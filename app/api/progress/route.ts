import { NextResponse } from 'next/server'
import { z } from 'zod'
import { isEntitlementActive } from '@/lib/payments/entitlement'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

const schema = z.object({
  lessonId: z.string().uuid(),
  positionSeconds: z.number().int().min(0),
  completed: z.boolean(),
})

type LessonAccessRow = {
  id: string
  duration_seconds: number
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
    return NextResponse.json({ error: 'Faça login para salvar o progresso.' }, { status: 401 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Dados inválidos.' }, { status: 400 })
  }

  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Dados de progresso inválidos.' }, { status: 400 })
  }

  const { data: lesson } = await supabase
    .from('lessons')
    .select(
      'id, duration_seconds, is_free, published_at, modules!inner ( course_id, courses!inner ( product_id ) )'
    )
    .eq('id', parsed.data.lessonId)
    .maybeSingle<LessonAccessRow>()

  if (!lesson || !lesson.published_at) {
    return NextResponse.json({ error: 'Aula não encontrada.' }, { status: 404 })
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

  const position = Math.min(
    Math.max(0, parsed.data.positionSeconds),
    Math.max(0, lesson.duration_seconds)
  )

  const { error } = parsed.data.completed
    ? await supabase.from('lesson_progress').upsert(
        {
          user_id: user.id,
          lesson_id: lesson.id,
          position_seconds: position,
          completed_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,lesson_id' }
      )
    : await supabase.from('lesson_progress').upsert(
        {
          user_id: user.id,
          lesson_id: lesson.id,
          position_seconds: position,
        },
        { onConflict: 'user_id,lesson_id' }
      )

  if (error) {
    console.error('Erro ao salvar progresso:', error)
    return NextResponse.json(
      { error: 'Não foi possível salvar o progresso.' },
      { status: 500 }
    )
  }

  return NextResponse.json({ ok: true, positionSeconds: position })
}
