import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getAdminProfile } from '@/lib/auth/admin'
import {
  createStreamDirectUpload,
  isStreamUploadConfigured,
} from '@/lib/cloudflare/stream'

export const dynamic = 'force-dynamic'

const payloadSchema = z.object({ lessonId: z.string().uuid() })

export async function POST(request: Request) {
  const admin = await getAdminProfile()
  if (!admin) {
    return NextResponse.json({ error: 'Acesso restrito.' }, { status: 403 })
  }

  if (!isStreamUploadConfigured()) {
    return NextResponse.json(
      {
        error:
          'Configure CLOUDFLARE_ACCOUNT_ID e CLOUDFLARE_STREAM_API_TOKEN para enviar vídeos.',
      },
      { status: 503 }
    )
  }

  const parsed = payloadSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ error: 'Aula inválida.' }, { status: 400 })
  }

  const { data: lesson } = await admin.supabase
    .from('lessons')
    .select('id, title')
    .eq('id', parsed.data.lessonId)
    .maybeSingle()

  if (!lesson) {
    return NextResponse.json({ error: 'Aula não encontrada.' }, { status: 404 })
  }

  try {
    const upload = await createStreamDirectUpload({ name: lesson.title })
    return NextResponse.json(upload)
  } catch (error) {
    console.error('Erro ao criar upload no Stream:', error)
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Não foi possível preparar o upload do vídeo.',
      },
      { status: 502 }
    )
  }
}
