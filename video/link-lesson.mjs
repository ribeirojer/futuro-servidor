/**
 * Vincula o vídeo do piloto a uma aula existente:
 * - sobe capa.png para o bucket público `thumbnails`;
 * - atualiza lessons.stream_uid e lessons.thumbnail_url.
 *
 * Uso:
 *   node --env-file=.env.local video/link-lesson.mjs <lesson_id>
 */

import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const outDir = path.join(here, 'out', 'piloto-crase')
const lessonId = process.argv[2]

if (!lessonId) {
  console.error('Uso: node --env-file=.env.local video/link-lesson.mjs <lesson_id>')
  process.exit(1)
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !serviceKey) {
  console.error('NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY são obrigatórios.')
  process.exit(1)
}

async function uploadThumbnail() {
  const buffer = await fs.readFile(path.join(outDir, 'capa.png'))
  const storagePath = `lessons/${lessonId}/capa.png`
  const response = await fetch(
    `${supabaseUrl}/storage/v1/object/thumbnails/${storagePath}`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${serviceKey}`,
        'Content-Type': 'image/png',
        'x-upsert': 'true',
      },
      body: buffer,
    },
  )

  if (!response.ok) {
    throw new Error(`Thumbnail ${response.status}: ${(await response.text()).slice(0, 400)}`)
  }

  return `${supabaseUrl}/storage/v1/object/public/thumbnails/${storagePath}`
}

async function patchLesson(fields) {
  const response = await fetch(
    `${supabaseUrl}/rest/v1/lessons?id=eq.${encodeURIComponent(lessonId)}`,
    {
      method: 'PATCH',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      },
      body: JSON.stringify(fields),
    },
  )

  const text = await response.text()
  if (!response.ok) {
    throw new Error(`Lesson ${response.status}: ${text.slice(0, 400)}`)
  }
  return text ? JSON.parse(text) : null
}

async function main() {
  const stream = JSON.parse(await fs.readFile(path.join(outDir, 'stream.json'), 'utf8'))
  if (!stream.uid) throw new Error('stream.json sem UID.')

  console.log(`Subindo thumbnail da aula ${lessonId}…`)
  const thumbnailUrl = await uploadThumbnail()

  console.log(`Vinculando UID ${stream.uid}…`)
  const updated = await patchLesson({
    stream_uid: stream.uid,
    thumbnail_url: thumbnailUrl,
    updated_at: new Date().toISOString(),
  })

  const result = {
    lessonId,
    streamUid: stream.uid,
    thumbnailUrl,
    updated,
  }
  await fs.writeFile(
    path.join(outDir, 'link.json'),
    JSON.stringify(result, null, 2),
    'utf8',
  )

  console.log(JSON.stringify(result, null, 2))
}

main().catch((error) => {
  console.error('\n[ERRO]', error)
  process.exit(1)
})
