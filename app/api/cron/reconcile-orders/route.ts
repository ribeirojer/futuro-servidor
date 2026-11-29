import { NextResponse } from 'next/server'
import { fulfillMercadoPagoOrder } from '@/lib/payments/fulfillment'
import { getMercadoPagoOrder, isMercadoPagoConfigured } from '@/lib/payments/mercadopago'
import { createAdminClient } from '@/lib/supabase/admin'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET

  if (!secret) {
    return NextResponse.json({ error: 'CRON_SECRET não configurado.' }, { status: 500 })
  }

  if (request.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }

  if (!isMercadoPagoConfigured()) {
    return NextResponse.json({ error: 'Mercado Pago não configurado.' }, { status: 503 })
  }

  const admin = createAdminClient()
  const cutoff = new Date(Date.now() - 2 * 60 * 1000).toISOString()

  const { data: orders, error } = await admin
    .from('orders')
    .select('id, provider_order_id')
    .eq('status', 'pending')
    .not('provider_order_id', 'is', null)
    .lt('created_at', cutoff)
    .order('created_at', { ascending: true })
    .limit(25)

  if (error) {
    console.error('Erro ao buscar pedidos pendentes:', error)
    return NextResponse.json({ error: 'Erro ao buscar pedidos.' }, { status: 500 })
  }

  let processed = 0

  for (const order of orders ?? []) {
    if (!order.provider_order_id) continue

    try {
      const mpOrder = await getMercadoPagoOrder(order.provider_order_id)
      await fulfillMercadoPagoOrder(admin, mpOrder)
      processed += 1
    } catch (error) {
      console.error(`Erro ao reconciliar pedido ${order.id}:`, error)
    }
  }

  return NextResponse.json({
    checked: orders?.length ?? 0,
    processed,
  })
}
