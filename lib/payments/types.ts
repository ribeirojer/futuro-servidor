import type { Database } from '@/lib/database.types'

export type PaymentMethod = 'pix' | 'card'

export type PaymentQuote = {
  subtotal: number
  discount: number
  total: number
  coupon: {
    id: string
    code: string
    value: number
  } | null
}

export type InternalOrderStatus = Database['public']['Enums']['order_status']

export type MercadoPagoPayment = {
  id?: string | number
  status?: string
  status_detail?: string
  qr_code?: string
  qr_code_base64?: string
  ticket_url?: string
  redirect_url?: string
  payment_method?: {
    id?: string
    type?: string
    qr_code?: string
    qr_code_base64?: string
    ticket_url?: string
    redirect_url?: string
    [key: string]: unknown
  }
  [key: string]: unknown
}

export type MercadoPagoOrder = {
  id: string | number
  status?: string
  status_detail?: string
  external_reference?: string
  total_amount?: string | number
  transactions?: {
    payments?: MercadoPagoPayment[]
  }
  [key: string]: unknown
}

export type PayerInput = {
  email: string
  firstName: string
  lastName: string
  cpf: string
}

export type CardInput = {
  token: string
  paymentMethodId: string
  installments: number
}
