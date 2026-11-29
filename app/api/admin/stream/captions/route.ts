import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getAdminProfile } from '@/lib/auth/admin'
import { isStreamUploadConfigured, uploadStreamCaption } from '@/lib/cloudflare/stream'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  const admin = await getAdminProfile()
  if (!admin) {
    return NextResponse.json({ error: 'Acesso restrito.' }, { status: 403 })
  }

  if (!isStreamUploadConfigured()) {
    return NextResponse.json(
      {
        error:
          'Configure CLOUDFLARE_ACCOUNT_ID e CLOUDFLARE_STREAM_API_TOKEN para enviar legendas.',
      },
      { status: 503 }
    )
  }

  const formData = await request.formData().catch(() => null)
  const lessonId = String(formData?.get('lessonId') ?? '')
  const language = String(formData?.get('language') ?? '')
  const file = formData?.get('file')

  if (
    !z.string().uuid().safeParse(lessonId).success ||
    !/^[a-z]{2}(-[A-Za-z]{2})?$/.test(language) ||
    !(file instanceof File)
  ) {
    return NextResponse.json({ error: 'Dados da legenda inválidos.' }, { status: 400 })
  }

  if (file.size > 5 * 1024 * 1024) {
    return NextResponse.json(
      { error: 'A legenda deve ter no máximo 5 MB.' },
      { status: 400 }
    )
  }

  const { data: lesson } = await admin.supabase
    .from('lessons')
    .select('stream_uid')
    .eq('id', lessonId)
    .maybeSingle()

  if (!lesson?.stream_uid) {
    return NextResponse.json(
      { error: 'Envie o vídeo antes da legenda.' },
      { status: 400 }
    )
  }

  try {
    await uploadStreamCaption({
      videoUid: lesson.stream_uid,
      language,
      file,
    })
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Erro ao enviar legenda:', error)
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : 'Não foi possível enviar a legenda.',
      },
      { status: 502 }
    )
  }
}
