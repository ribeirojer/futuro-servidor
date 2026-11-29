import 'server-only'

import type { SupabaseClient } from '@supabase/supabase-js'
import type { Json, Database } from '@/lib/database.types'
import { sendPurchaseEmail } from '@/lib/email/purchase'
import { getMercadoPagoStatus } from '@/lib/payments/mercadopago'
import type { MercadoPagoOrder } from '@/lib/payments/types'

export async function fulfillMercadoPagoOrder(
  admin: SupabaseClient<Database>,
  mpOrder: MercadoPagoOrder
) {
  const externalReference = mpOrder.external_reference

  if (!externalReference) {
    throw new Error('Pedido do Mercado Pago sem external_reference.')
  }

  const { data: order, error: orderError } = await admin
    .from('orders')
    .select('*')
    .eq('id', externalReference)
    .maybeSingle()

  if (orderError) throw orderError
  if (!order) throw new Error('Pedido interno não encontrado.')

  const expectedAmount = order.total_cents / 100
  const actualAmount = Number(mpOrder.total_amount)

  if (Number.isFinite(actualAmount) && Math.abs(actualAmount - expectedAmount) > 0.01) {
    throw new Error('Valor do pagamento não confere com o pedido.')
  }

  const { data: item, error: itemError } = await admin
    .from('order_items')
    .select('*')
    .eq('order_id', order.id)
    .limit(1)
    .maybeSingle()

  if (itemError) throw itemError
  if (!item) throw new Error('Item do pedido não encontrado.')

  const { data: product, error: productError } = await admin
    .from('products')
    .select('id, title, access_days')
    .eq('id', item.product_id)
    .maybeSingle()

  if (productError) throw productError
  if (!product) throw new Error('Produto do pedido não encontrado.')

  const status = getMercadoPagoStatus(mpOrder)
  const now = new Date().toISOString()
  const mpPayment = mpOrder.transactions?.payments?.[0]

  const { data: existingPayment } = await admin
    .from('payments')
    .select('*')
    .eq('order_id', order.id)
    .limit(1)
    .maybeSingle()

  const method =
    existingPayment?.method ??
    (mpPayment?.payment_method?.type === 'bank_transfer' ? 'pix' : 'credit_card')

  const { error: updateError } = await admin
    .from('orders')
    .update({
      status: status.status,
      provider_order_id: String(mpOrder.id),
      paid_at: status.paid ? order.paid_at ?? now : order.paid_at,
      updated_at: now,
    })
    .eq('id', order.id)

  if (updateError) throw updateError

  const paymentRow = {
    order_id: order.id,
    provider_payment_id: mpPayment?.id ? String(mpPayment.id) : null,
    method,
    amount_cents: order.total_cents,
    status: status.paymentStatus,
    status_detail: status.detail,
    raw: mpOrder as unknown as Json,
    updated_at: now,
  }

  if (existingPayment) {
    const { error } = await admin
      .from('payments')
      .update(paymentRow)
      .eq('id', existingPayment.id)
    if (error) throw error
  } else {
    const { error } = await admin.from('payments').insert(paymentRow)
    if (error) throw error
  }

  if (status.paid) {
    const accessDays = product.access_days ?? 365
    const expiresAt = new Date(Date.now() + accessDays * 86_400_000).toISOString()

    const { error } = await admin.from('entitlements').upsert(
      {
        user_id: order.user_id,
        product_id: item.product_id,
        order_id: order.id,
        granted_at: now,
        expires_at: expiresAt,
        revoked_at: null,
      },
      { onConflict: 'user_id,product_id' }
    )

    if (error) throw error

    if (order.status !== 'paid') {
      const { data: profile } = await admin
        .from('profiles')
        .select('email, full_name')
        .eq('id', order.user_id)
        .maybeSingle()

      if (profile?.email) {
        await sendPurchaseEmail({
          to: profile.email,
          name: profile.full_name || 'Aluno',
          productTitle: product.title,
          orderId: order.id,
          accessUntil: expiresAt,
        })
      }
    }
  } else if (status.status === 'refunded' || status.status === 'chargeback') {
    await admin
      .from('entitlements')
      .update({ revoked_at: now })
      .eq('user_id', order.user_id)
      .eq('product_id', item.product_id)
  }

  return {
    status: status.status,
    paid: status.paid,
  }
}
