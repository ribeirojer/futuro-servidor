/**
 * Sobe o piloto para o Cloudflare Stream e envia a legenda pt-BR.
 *
 * Uso:
 *   npm run stream:upload
 *
 * Requer CLOUDFLARE_ACCOUNT_ID e CLOUDFLARE_STREAM_API_TOKEN no .env.local.
 * O vídeo é criado com requireSignedURLs, igual ao fluxo do admin.
 */

import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const videoPath = path.join(here, 'out', 'piloto-crase', 'piloto-crase.mp4')
const captionPath = path.join(here, 'out', 'piloto-crase', 'legenda.vtt')
const resultPath = path.join(here, 'out', 'piloto-crase', 'stream.json')

const accountId = process.env.CLOUDFLARE_ACCOUNT_ID
const token = process.env.CLOUDFLARE_STREAM_API_TOKEN

if (!accountId || !token) {
  console.error('CLOUDFLARE_ACCOUNT_ID e CLOUDFLARE_STREAM_API_TOKEN são obrigatórios.')
  process.exit(1)
}

const apiBase = `https://api.cloudflare.com/client/v4/accounts/${accountId}`

async function streamApi(pathname, init = {}) {
  const response = await fetch(`${apiBase}${pathname}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(init.headers ?? {}),
    },
  })

  const text = await response.text()
  let data = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = null
  }

  if (!response.ok || !data?.success) {
    const message =
      data?.errors?.map((error) => error.message).filter(Boolean).join(' ') ||
      `Cloudflare ${response.status}: ${text.slice(0, 400)}`
    throw new Error(message)
  }

  return data.result
}

async function createUpload() {
  const result = await streamApi('/stream/direct_upload', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      maxDurationSeconds: 14_400,
      requireSignedURLs: true,
      meta: { name: 'Crase: obrigatória, proibida e facultativa' },
    }),
  })

  if (!result?.uploadURL || !result?.uid) {
    throw new Error('Cloudflare não retornou uploadURL/uid.')
  }
  return result
}

async function uploadFile(uploadURL, filePath, type) {
  const buffer = await fs.readFile(filePath)
  const form = new FormData()
  form.append('file', new Blob([buffer], { type }), path.basename(filePath))
  const response = await fetch(uploadURL, { method: 'POST', body: form })
  const text = await response.text()
  if (!response.ok) {
    throw new Error(`Upload ${response.status}: ${text.slice(0, 400)}`)
  }
}

async function waitReady(uid) {
  for (let attempt = 1; attempt <= 60; attempt += 1) {
    const video = await streamApi(`/stream/${encodeURIComponent(uid)}`)
    const state = video?.status?.state ?? 'unknown'
    console.log(`  status ${attempt}: ${state}`)
    if (state === 'ready') return video
    if (state === 'error') throw new Error('Cloudflare Stream marcou o vídeo como erro.')
    await new Promise((resolve) => setTimeout(resolve, 5000))
  }
  throw new Error('Tempo esgotado aguardando o processamento do Stream.')
}

async function uploadCaption(uid) {
  const buffer = await fs.readFile(captionPath)
  const form = new FormData()
  form.append('file', new Blob([buffer], { type: 'text/vtt' }), 'legenda.vtt')
  await streamApi(
    `/stream/${encodeURIComponent(uid)}/captions/pt-BR`,
    { method: 'PUT', body: form },
  )
}

async function main() {
  console.log('Criando upload no Cloudflare Stream…')
  const upload = await createUpload()
  console.log(`UID: ${upload.uid}`)

  console.log('Enviando vídeo…')
  await uploadFile(upload.uploadURL, videoPath, 'video/mp4')

  console.log('Aguardando processamento…')
  const video = await waitReady(upload.uid)

  console.log('Enviando legenda pt-BR…')
  await uploadCaption(upload.uid)

  const result = {
    uid: upload.uid,
    status: video.status?.state ?? 'ready',
    duration: video.duration ?? null,
    size: video.size ?? null,
    created: video.created ?? null,
    thumbnail: video.thumbnail ?? null,
    preview: video.preview ?? null,
    dashboards: `https://dash.cloudflare.com/${accountId}/stream/${upload.uid}`,
    requireSignedURLs: video.requireSignedURLs ?? true,
    caption: 'pt-BR',
  }

  await fs.writeFile(resultPath, JSON.stringify(result, null, 2), 'utf8')
  console.log('\nUpload concluído.')
  console.log(JSON.stringify(result, null, 2))
}

main().catch((error) => {
  console.error('\n[ERRO]', error)
  process.exit(1)
})
