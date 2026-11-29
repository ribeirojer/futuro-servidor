import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getCatalogExams } from '@/lib/catalog'
import {
  createMercadoPagoOrder,
  extractPixData,
  getMercadoPagoStatus,
  isMercadoPagoConfigured,
} from '@/lib/payments/mercadopago'
import { fulfillMercadoPagoOrder } from '@/lib/payments/fulfillment'
import { isEntitlementActive } from '@/lib/payments/entitlement'
import { CouponError, quoteOrder } from '@/lib/payments/pricing'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'
export const maxDuration = 30

const schema = z
  .object({
    productSlug: z.string().min(1),
    method: z.enum(['pix', 'card']),
    couponCode: z.string().trim().max(32).optional().nullable(),
    cpf: z.string().regex(/^\d{11}$/, 'Informe um CPF válido.'),
    cardToken: z.string().min(1).optional(),
    paymentMethodId: z.string().min(1).optional(),
    installments: z.coerce.number().int().min(1).max(12).optional(),
  })
  .refine(
    data =>
      data.method !== 'card' || Boolean(data.cardToken && data.paymentMethodId),
    { message: 'Dados do cartão incompletos.', path: ['cardToken'] }
  )

export async function POST(request: Request) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Faça login para continuar.' }, { status: 401 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Dados inválidos.' }, { status: 400 })
  }

  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Dados inválidos.' },
      { status: 400 }
    )
  }

  if (!isMercadoPagoConfigured()) {
    return NextResponse.json(
      { error: 'Pagamentos ainda não configurados. Tente novamente mais tarde.' },
      { status: 503 }
    )
  }

  const exams = await getCatalogExams({ fallback: false })
  const product = exams.find(exam => exam.slug === parsed.data.productSlug)

  if (!product) {
    return NextResponse.json({ error: 'Preparatório não encontrado.' }, { status: 404 })
  }

  const admin = createAdminClient()
  const now = new Date().toISOString()

  const { data: existingEntitlement } = await admin
    .from('entitlements')
    .select('expires_at, revoked_at')
    .eq('user_id', user.id)
    .eq('product_id', product.id)
    .maybeSingle()

  const hasAccess = isEntitlementActive(existingEntitlement)

  if (hasAccess) {
    return NextResponse.json(
      { error: 'Você já tem acesso a este preparatório.' },
      { status: 409 }
    )
  }

  let quote
  try {
    quote = await quoteOrder(admin, product, parsed.data.method, parsed.data.couponCode)
  } catch (error) {
    if (error instanceof CouponError) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    console.error('Erro ao calcular pedido:', error)
    return NextResponse.json(
      { error: 'Não foi possível calcular o pedido.' },
      { status: 500 }
    )
  }

  const expiresAt =
    parsed.data.method === 'pix'
      ? new Date(Date.now() + 30 * 60 * 1000).toISOString()
      : null

  const { data: order, error: orderError } = await admin
    .from('orders')
    .insert({
      user_id: user.id,
      status: 'pending',
      subtotal_cents: quote.subtotal,
      discount_cents: quote.discount,
      total_cents: quote.total,
      coupon_id: quote.coupon?.id ?? null,
      provider: 'mercadopago',
      expires_at: expiresAt,
      updated_at: now,
    })
    .select('id')
    .single()

  if (orderError || !order) {
    console.error('Erro ao criar pedido:', orderError)
    return NextResponse.json(
      { error: 'Não foi possível criar o pedido.' },
      { status: 500 }
    )
  }

  const { error: itemError } = await admin.from('order_items').insert({
    order_id: order.id,
    product_id: product.id,
    title_snapshot: product.title,
    price_cents: quote.subtotal,
  })

  if (itemError) {
    await admin.from('orders').update({ status: 'failed', updated_at: now }).eq('id', order.id)
    console.error('Erro ao criar item do pedido:', itemError)
    return NextResponse.json(
      { error: 'Não foi possível criar o pedido.' },
      { status: 500 }
    )
  }

  if (quote.coupon) {
    const { data: redeemed, error: redeemError } = await admin.rpc('redeem_coupon', {
      target_coupon_id: quote.coupon.id,
    })

    if (redeemError || !redeemed) {
      await admin.from('orders').update({ status: 'failed', updated_at: now }).eq('id', order.id)
      return NextResponse.json(
        { error: 'Este cupom não está mais disponível.' },
        { status: 409 }
      )
    }
  }

  const { data: profile } = await admin
    .from('profiles')
    .select('full_name, email')
    .eq('id', user.id)
    .maybeSingle()

  const fullName = profile?.full_name?.trim() || user.email?.split('@')[0] || 'Aluno'
  const [firstName, ...lastNameParts] = fullName.split(/\s+/)
  const lastName = lastNameParts.join(' ') || 'Aluno'
  const payerEmail = profile?.email || user.email || ''

  await admin.from('profiles').update({ cpf: parsed.data.cpf }).eq('id', user.id)

  const { error: paymentError } = await admin.from('payments').insert({
    order_id: order.id,
    method: parsed.data.method === 'pix' ? 'pix' : 'credit_card',
    amount_cents: quote.total,
    status: 'pending',
    raw: {},
  })

  if (paymentError) {
    console.error('Erro ao criar pagamento local:', paymentError)
  }

  let mpOrder
  try {
    mpOrder = await createMercadoPagoOrder({
      internalOrderId: order.id,
      amountCents: quote.total,
      method: parsed.data.method,
      payer: {
        email: payerEmail,
        firstName,
        lastName,
        cpf: parsed.data.cpf,
      },
      card:
        parsed.data.method === 'card'
          ? {
              token: parsed.data.cardToken!,
              paymentMethodId: parsed.data.paymentMethodId!,
              installments: parsed.data.installments ?? 1,
            }
          : undefined,
    })
  } catch (error) {
    console.error('Erro ao criar pagamento no Mercado Pago:', error)
    await admin
      .from('orders')
      .update({ status: 'failed', updated_at: now })
      .eq('id', order.id)

    if (quote.coupon) {
      await admin.rpc('release_coupon', { target_coupon_id: quote.coupon.id })
    }

    return NextResponse.json(
      { error: 'Não foi possível iniciar o pagamento. Tente novamente.' },
      { status: 502 }
    )
  }

  const pix = extractPixData(mpOrder)

  await admin
    .from('orders')
    .update({
      provider_order_id: String(mpOrder.id),
      pix_qr_code: pix.qrCodeBase64,
      pix_copy_paste: pix.qrCode,
      updated_at: now,
    })
    .eq('id', order.id)

  try {
    await fulfillMercadoPagoOrder(admin, mpOrder)
  } catch (error) {
    console.error('Erro ao conciliar pedido após criação:', error)
  }

  const status = getMercadoPagoStatus(mpOrder)

  return NextResponse.json({
    orderId: order.id,
    status: status.status,
    paid: status.paid,
    total: quote.total,
    redirectUrl: pix.redirectUrl,
    pix:
      parsed.data.method === 'pix'
        ? {
            qrCode: pix.qrCode,
            qrCodeBase64: pix.qrCodeBase64,
            ticketUrl: pix.ticketUrl,
            expiresAt,
          }
        : null,
  })
}
