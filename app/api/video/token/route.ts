import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createStreamToken, isStreamConfigured } from '@/lib/cloudflare/stream'
import { isEntitlementActive } from '@/lib/payments/entitlement'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

const schema = z.object({
  lessonId: z.string().uuid(),
})

type LessonAccessRow = {
  id: string
  stream_uid: string | null
  is_free: boolean
  published_at: string | null
  modules:
    | {
        course_id: string
        courses:
          | { product_id: string }
          | { product_id: string }[]
          | null
      }
    | {
        course_id: string
        courses:
          | { product_id: string }
          | { product_id: string }[]
          | null
      }[]
    | null
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Faça login para assistir.' }, { status: 401 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Dados inválidos.' }, { status: 400 })
  }

  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Aula inválida.' }, { status: 400 })
  }

  const { data: lesson } = await supabase
    .from('lessons')
    .select(
      'id, stream_uid, is_free, published_at, modules!inner ( course_id, courses!inner ( product_id ) )'
    )
    .eq('id', parsed.data.lessonId)
    .maybeSingle<LessonAccessRow>()

  if (!lesson || !lesson.published_at) {
    return NextResponse.json({ error: 'Aula não encontrada.' }, { status: 404 })
  }

  if (!lesson.stream_uid) {
    return NextResponse.json({ error: 'Vídeo ainda não disponível.' }, { status: 404 })
  }

  const moduleRow = Array.isArray(lesson.modules) ? lesson.modules[0] : lesson.modules
  const course = moduleRow?.courses
    ? Array.isArray(moduleRow.courses)
      ? moduleRow.courses[0]
      : moduleRow.courses
    : null

  if (!course) {
    return NextResponse.json({ error: 'Aula sem curso vinculado.' }, { status: 404 })
  }

  if (!lesson.is_free) {
    const { data: entitlement } = await supabase
      .from('entitlements')
      .select('expires_at, revoked_at')
      .eq('user_id', user.id)
      .eq('product_id', course.product_id)
      .maybeSingle()

    if (!isEntitlementActive(entitlement)) {
      return NextResponse.json({ error: 'Você não tem acesso a esta aula.' }, { status: 403 })
    }
  }

  if (!isStreamConfigured()) {
    return NextResponse.json(
      { error: 'Vídeo em configuração. Tente novamente mais tarde.' },
      { status: 503 }
    )
  }

  try {
    const data = await createStreamToken(lesson.stream_uid)
    return NextResponse.json(data)
  } catch (error) {
    console.error('Erro ao gerar token de vídeo:', error)
    return NextResponse.json(
      { error: 'Não foi possível liberar o vídeo.' },
      { status: 500 }
    )
  }
}
