import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 })
  }

  const [profile, orders, entitlements, progress, reviews, supportRequests] = await Promise.all([
    supabase
      .from('profiles')
      .select('full_name, email, phone, cpf, created_at, updated_at')
      .eq('id', user.id)
      .maybeSingle(),
    supabase
      .from('orders')
      .select(
        `
          id,
          status,
          subtotal_cents,
          discount_cents,
          total_cents,
          created_at,
          paid_at,
          expires_at,
          order_items ( title_snapshot, price_cents ),
          payments ( method, status, status_detail, amount_cents, provider_payment_id, created_at )
        `
      )
      .eq('user_id', user.id)
      .order('created_at', { ascending: false }),
    supabase
      .from('entitlements')
      .select(
        `
          granted_at,
          expires_at,
          revoked_at,
          order_id,
          products ( title, slug )
        `
      )
      .eq('user_id', user.id)
      .order('granted_at', { ascending: false }),
    supabase
      .from('lesson_progress')
      .select(
        `
          position_seconds,
          completed_at,
          updated_at,
          lessons ( title, modules ( title, courses ( title ) ) )
        `
      )
      .eq('user_id', user.id),
    supabase
      .from('product_reviews')
      .select('rating, title, body, status, created_at, updated_at, products ( title, slug )')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false }),
    supabase
      .from('support_requests')
      .select('category, subject, message, status, created_at, updated_at, resolved_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false }),
  ])

  const errors = [
    profile.error,
    orders.error,
    entitlements.error,
    progress.error,
    reviews.error,
    supportRequests.error,
  ].filter(Boolean)

  if (errors.length > 0) {
    console.error('Falha ao gerar exportação de dados:', errors)
    return NextResponse.json(
      { error: 'Não foi possível gerar a exportação agora.' },
      { status: 500 }
    )
  }

  const payload = {
    exported_at: new Date().toISOString(),
    account: {
      id: user.id,
      email: user.email,
      created_at: user.created_at,
      profile: profile.data,
    },
    orders: orders.data ?? [],
    entitlements: entitlements.data ?? [],
    lesson_progress: progress.data ?? [],
    reviews: reviews.data ?? [],
    support_requests: supportRequests.data ?? [],
  }

  const filename = `futuro-servidor-dados-${new Date().toISOString().slice(0, 10)}.json`

  return new NextResponse(JSON.stringify(payload, null, 2), {
    headers: {
      'Cache-Control': 'no-store',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
