import 'server-only'

import { createPrivateKey } from 'node:crypto'
import { importPKCS8, SignJWT } from 'jose'

let privateKeyPromise: Promise<CryptoKey> | null = null

function normalizePrivateKey(pem: string) {
  if (!pem.includes('BEGIN RSA PRIVATE KEY')) return pem

  return createPrivateKey({ key: pem, format: 'pem', type: 'pkcs1' })
    .export({ type: 'pkcs8', format: 'pem' })
    .toString()
}

export function isStreamConfigured() {
  return Boolean(
    process.env.CLOUDFLARE_STREAM_SIGNING_KEY_ID &&
      process.env.CLOUDFLARE_STREAM_SIGNING_PRIVATE_KEY_B64 &&
      process.env.NEXT_PUBLIC_CLOUDFLARE_STREAM_CUSTOMER_CODE
  )
}

export function isStreamUploadConfigured() {
  return Boolean(
    process.env.CLOUDFLARE_ACCOUNT_ID && process.env.CLOUDFLARE_STREAM_API_TOKEN
  )
}

function getStreamApiConfig() {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID
  const token = process.env.CLOUDFLARE_STREAM_API_TOKEN

  if (!accountId || !token) {
    throw new Error('Cloudflare Stream não configurado para upload.')
  }

  return { accountId, token }
}

async function streamApi(path: string, init: RequestInit) {
  const { accountId, token } = getStreamApiConfig()
  const response = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${accountId}${path}`,
    {
      ...init,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(init.headers ?? {}),
      },
      signal: AbortSignal.timeout(30_000),
    }
  )

  const text = await response.text()
  let data: {
    success?: boolean
    errors?: Array<{ message?: string }>
    result?: unknown
  } | null = null

  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = null
  }

  if (!response.ok || !data?.success) {
    const message =
      data?.errors?.map(error => error.message).filter(Boolean).join(' ') ||
      'A Cloudflare recusou a operação.'
    throw new Error(message)
  }

  return data.result
}

export async function createStreamDirectUpload(input: {
  name: string
  maxDurationSeconds?: number
}) {
  const result = (await streamApi('/stream/direct_upload', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      maxDurationSeconds: input.maxDurationSeconds ?? 14_400,
      requireSignedURLs: true,
      meta: { name: input.name.slice(0, 120) },
    }),
  })) as { uploadURL?: string; uid?: string } | null

  if (!result?.uploadURL || !result.uid) {
    throw new Error('A Cloudflare não retornou a URL de upload.')
  }

  return { uploadURL: result.uploadURL, uid: result.uid }
}

export async function uploadStreamCaption(input: {
  videoUid: string
  language: string
  file: File
}) {
  const form = new FormData()
  form.append('file', input.file)

  await streamApi(
    `/stream/${encodeURIComponent(input.videoUid)}/captions/${encodeURIComponent(input.language)}`,
    {
      method: 'PUT',
      body: form,
    }
  )
}

function getPrivateKey() {
  if (privateKeyPromise) return privateKeyPromise

  const raw = process.env.CLOUDFLARE_STREAM_SIGNING_PRIVATE_KEY_B64

  if (!raw) {
    throw new Error('CLOUDFLARE_STREAM_SIGNING_PRIVATE_KEY_B64 não configurada.')
  }

  const pem = raw.includes('BEGIN')
    ? raw
    : Buffer.from(raw, 'base64').toString('utf8')

  privateKeyPromise = importPKCS8(normalizePrivateKey(pem), 'RS256')

  return privateKeyPromise
}

export async function createStreamToken(videoUid: string) {
  const keyId = process.env.CLOUDFLARE_STREAM_SIGNING_KEY_ID
  const customerCode = process.env.NEXT_PUBLIC_CLOUDFLARE_STREAM_CUSTOMER_CODE

  if (!keyId || !customerCode) {
    throw new Error('Cloudflare Stream não configurado.')
  }

  const privateKey = await getPrivateKey()
  const now = Math.floor(Date.now() / 1000)
  const expiresAt = now + 2 * 60 * 60

  const token = await new SignJWT({
    kid: keyId,
    downloadable: false,
  })
    .setProtectedHeader({ alg: 'RS256', kid: keyId })
    .setSubject(videoUid)
    .setIssuedAt(now)
    .setExpirationTime(expiresAt)
    .sign(privateKey)

  return { token, customerCode, expiresAt }
}
