import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getAdminProfile } from '@/lib/auth/admin'
import { createAdminClient } from '@/lib/supabase/admin'

export const dynamic = 'force-dynamic'

const imageTypes: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}

const payloadSchema = z.object({
  bucket: z.enum(['thumbnails', 'materials']),
  lessonId: z.string().uuid(),
  filename: z.string().min(1).max(240),
  contentType: z.string().min(1).max(120),
  size: z.number().int().positive(),
})

export async function POST(request: Request) {
  const admin = await getAdminProfile()
  if (!admin) {
    return NextResponse.json({ error: 'Acesso restrito.' }, { status: 403 })
  }

  const parsed = payloadSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ error: 'Dados do upload inválidos.' }, { status: 400 })
  }

  const { bucket, lessonId, filename, contentType, size } = parsed.data
  const { data: lesson } = await admin.supabase
    .from('lessons')
    .select('id')
    .eq('id', lessonId)
    .maybeSingle()

  if (!lesson) {
    return NextResponse.json({ error: 'Aula não encontrada.' }, { status: 404 })
  }

  let extension: string

  if (bucket === 'thumbnails') {
    extension = imageTypes[contentType] ?? ''
    if (!extension) {
      return NextResponse.json(
        { error: 'Envie uma imagem JPG, PNG ou WebP.' },
        { status: 400 }
      )
    }
    if (size > 8 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'A thumbnail deve ter no máximo 8 MB.' },
        { status: 400 }
      )
    }
  } else {
    const isPdf =
      contentType === 'application/pdf' || filename.toLowerCase().endsWith('.pdf')
    if (!isPdf) {
      return NextResponse.json({ error: 'Envie um arquivo PDF.' }, { status: 400 })
    }
    if (size > 50 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'O material deve ter no máximo 50 MB.' },
        { status: 400 }
      )
    }
    extension = 'pdf'
  }

  const path = `lessons/${lessonId}/${crypto.randomUUID()}.${extension}`
  const storage = createAdminClient().storage.from(bucket)
  const { data, error } = await storage.createSignedUploadUrl(path)

  if (error || !data) {
    console.error('Erro ao assinar upload:', error)
    return NextResponse.json(
      { error: 'Não foi possível preparar o upload.' },
      { status: 500 }
    )
  }

  const publicUrl =
    bucket === 'thumbnails'
      ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/thumbnails/${path}`
      : null

  return NextResponse.json({
    path,
    token: data.token,
    signedUrl: data.signedUrl,
    publicUrl,
  })
}
