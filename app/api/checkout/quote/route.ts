import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getCatalogExams } from '@/lib/catalog'
import { CouponError, quoteOrder } from '@/lib/payments/pricing'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'

const schema = z.object({
  productSlug: z.string().min(1),
  method: z.enum(['pix', 'card']),
  couponCode: z.string().trim().max(32).optional().nullable(),
})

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
    return NextResponse.json({ error: 'Dados inválidos.' }, { status: 400 })
  }

  const exams = await getCatalogExams({ fallback: false })
  const product = exams.find(exam => exam.slug === parsed.data.productSlug)

  if (!product) {
    return NextResponse.json({ error: 'Preparatório não encontrado.' }, { status: 404 })
  }

  const admin = createAdminClient()

  try {
    const quote = await quoteOrder(
      admin,
      product,
      parsed.data.method,
      parsed.data.couponCode
    )

    return NextResponse.json(quote)
  } catch (error) {
    if (error instanceof CouponError) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    console.error('Erro ao cotar pedido:', error)
    return NextResponse.json(
      { error: 'Não foi possível calcular o pedido.' },
      { status: 500 }
    )
  }
}
