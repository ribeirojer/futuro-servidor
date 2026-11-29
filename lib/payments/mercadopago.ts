import 'server-only'

import type {
  CardInput,
  InternalOrderStatus,
  MercadoPagoOrder,
  MercadoPagoPayment,
  PayerInput,
  PaymentMethod,
} from '@/lib/payments/types'

const API_BASE = 'https://api.mercadopago.com'

export class MercadoPagoError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
    public readonly details?: unknown
  ) {
    super(message)
    this.name = 'MercadoPagoError'
  }
}

export function isMercadoPagoConfigured() {
  return Boolean(process.env.MERCADO_PAGO_ACCESS_TOKEN)
}

function getAccessToken() {
  const token = process.env.MERCADO_PAGO_ACCESS_TOKEN
  if (!token) {
    throw new MercadoPagoError('Mercado Pago não configurado.', 503)
  }
  return token
}

async function parseResponse(response: Response) {
  const text = await response.text()
  if (!text) return null

  try {
    return JSON.parse(text) as unknown
  } catch {
    return { message: text }
  }
}

export async function createMercadoPagoOrder(input: {
  internalOrderId: string
  amountCents: number
  method: PaymentMethod
  payer: PayerInput
  card?: CardInput
}): Promise<MercadoPagoOrder> {
  const token = getAccessToken()
  const amount = (input.amountCents / 100).toFixed(2)

  const payment: Record<string, unknown> =
    input.method === 'pix'
      ? {
          amount,
          payment_method: {
            id: 'pix',
            type: 'bank_transfer',
          },
          expiration_time: 'PT30M',
        }
      : {
          amount,
          payment_method: {
            id: input.card?.paymentMethodId,
            type: 'credit_card',
            token: input.card?.token,
            installments: input.card?.installments ?? 1,
          },
        }

  const body = {
    type: 'online',
    processing_mode: 'automatic',
    external_reference: input.internalOrderId,
    total_amount: amount,
    payer: {
      email: input.payer.email,
      first_name: input.payer.firstName,
      last_name: input.payer.lastName,
      identification: {
        type: 'CPF',
        number: input.payer.cpf,
      },
    },
    transactions: {
      payments: [payment],
    },
  }

  const response = await fetch(`${API_BASE}/v1/orders`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'X-Idempotency-Key': input.internalOrderId,
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(20_000),
  })

  const data = await parseResponse(response)

  if (!response.ok) {
    throw new MercadoPagoError('Não foi possível criar o pagamento.', response.status, data)
  }

  return data as MercadoPagoOrder
}

export async function getMercadoPagoOrder(orderId: string): Promise<MercadoPagoOrder> {
  const token = getAccessToken()
  const response = await fetch(`${API_BASE}/v1/orders/${encodeURIComponent(orderId)}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    signal: AbortSignal.timeout(20_000),
  })

  const data = await parseResponse(response)

  if (!response.ok) {
    throw new MercadoPagoError('Não foi possível consultar o pagamento.', response.status, data)
  }

  return data as MercadoPagoOrder
}

export function extractPixData(order: MercadoPagoOrder) {
  const payment: MercadoPagoPayment | undefined = order.transactions?.payments?.[0]
  const method = payment?.payment_method

  return {
    payment: payment ?? null,
    qrCode: method?.qr_code ?? payment?.qr_code ?? null,
    qrCodeBase64: method?.qr_code_base64 ?? payment?.qr_code_base64 ?? null,
    ticketUrl: method?.ticket_url ?? payment?.ticket_url ?? null,
    redirectUrl: method?.redirect_url ?? payment?.redirect_url ?? null,
  }
}

export function getMercadoPagoStatus(order: MercadoPagoOrder): {
  paid: boolean
  status: InternalOrderStatus
  paymentStatus: string
  detail: string | null
} {
  const payment = order.transactions?.payments?.[0]
  const paymentStatus = payment?.status ?? order.status ?? 'pending'
  const orderStatus = order.status ?? 'pending'
  const detail = payment?.status_detail ?? order.status_detail ?? null

  const paid =
    paymentStatus === 'approved' ||
    paymentStatus === 'accredited' ||
    (orderStatus === 'processed' && detail === 'accredited')

  let status: InternalOrderStatus = 'pending'

  if (paid) {
    status = 'paid'
  } else if (paymentStatus === 'refunded') {
    status = 'refunded'
  } else if (paymentStatus === 'charged_back') {
    status = 'chargeback'
  } else if (paymentStatus === 'rejected' || orderStatus === 'failed') {
    status = 'failed'
  } else if (orderStatus === 'cancelled') {
    status = 'cancelled'
  } else if (orderStatus === 'expired') {
    status = 'expired'
  }

  return { paid, status, paymentStatus, detail }
}
