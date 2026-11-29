import 'server-only'

import { importPKCS8, SignJWT } from 'jose'

let privateKeyPromise: Promise<CryptoKey> | null = null

export function isStreamConfigured() {
  return Boolean(
    process.env.CLOUDFLARE_STREAM_SIGNING_KEY_ID &&
      process.env.CLOUDFLARE_STREAM_SIGNING_PRIVATE_KEY_B64 &&
      process.env.NEXT_PUBLIC_CLOUDFLARE_STREAM_CUSTOMER_CODE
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

  privateKeyPromise = importPKCS8(pem, 'RS256')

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
