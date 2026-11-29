import { NextResponse } from 'next/server'
import type { Json } from '@/lib/database.types'
import { fulfillMercadoPagoOrder } from '@/lib/payments/fulfillment'
import { getMercadoPagoOrder, isMercadoPagoConfigured } from '@/lib/payments/mercadopago'
import { verifyMercadoPagoSignature } from '@/lib/payments/webhook'
import { createAdminClient } from '@/lib/supabase/admin'

export const dynamic = 'force-dynamic'
export const maxDuration = 30

type WebhookBody = {
  id?: string | number
  type?: string
  action?: string
  data?: {
    id?: string | number
  }
}

export async function POST(request: Request) {
  const rawBody = await request.text()

  let body: WebhookBody
  try {
    body = JSON.parse(rawBody) as WebhookBody
  } catch {
    return NextResponse.json({ error: 'Payload inválido.' }, { status: 400 })
  }

  const secret = process.env.MERCADO_PAGO_WEBHOOK_SECRET
  const dataId = body.data?.id ? String(body.data.id) : null

  if (!secret) {
    console.error('MERCADO_PAGO_WEBHOOK_SECRET não configurado.')
    return NextResponse.json({ error: 'Webhook não configurado.' }, { status: 500 })
  }

  const validSignature = verifyMercadoPagoSignature({
    signature: request.headers.get('x-signature'),
    requestId: request.headers.get('x-request-id'),
    dataId,
    secret,
  })

  if (!validSignature) {
    return NextResponse.json({ error: 'Assinatura inválida.' }, { status: 401 })
  }

  if (!dataId) {
    return NextResponse.json({ error: 'ID do pagamento ausente.' }, { status: 400 })
  }

  if (body.type && body.type !== 'order') {
    return NextResponse.json({ ok: true, ignored: true })
  }

  if (!isMercadoPagoConfigured()) {
    return NextResponse.json({ error: 'Mercado Pago não configurado.' }, { status: 500 })
  }

  const admin = createAdminClient()
  const eventId = body.id
    ? String(body.id)
    : `${body.type ?? 'order'}:${dataId}:${body.action ?? 'event'}`

  const { data: event, error: eventError } = await admin
    .from('webhook_events')
    .upsert(
      {
        provider: 'mercadopago',
        provider_event_id: eventId,
        type: body.type ?? 'order',
        payload: body as unknown as Json,
      },
      { onConflict: 'provider,provider_event_id' }
    )
    .select('*')
    .single()

  if (eventError || !event) {
    console.error('Erro ao registrar webhook:', eventError)
    return NextResponse.json({ error: 'Erro ao registrar evento.' }, { status: 500 })
  }

  if (event.processed_at) {
    return NextResponse.json({ ok: true, duplicated: true })
  }

  try {
    const mpOrder = await getMercadoPagoOrder(dataId)
    const result = await fulfillMercadoPagoOrder(admin, mpOrder)

    await admin
      .from('webhook_events')
      .update({ processed_at: new Date().toISOString(), error: null })
      .eq('id', event.id)

    return NextResponse.json({ ok: true, ...result })
  } catch (error) {
    console.error('Erro ao processar webhook do Mercado Pago:', error)

    await admin
      .from('webhook_events')
      .update({
        error: error instanceof Error ? error.message : 'Erro desconhecido',
      })
      .eq('id', event.id)

    return NextResponse.json({ error: 'Falha ao processar evento.' }, { status: 500 })
  }
}
