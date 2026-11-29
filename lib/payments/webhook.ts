import { createHmac, timingSafeEqual } from 'node:crypto'

export function verifyMercadoPagoSignature(input: {
  signature: string | null
  requestId: string | null
  dataId: string | null
  secret: string | undefined
  toleranceSeconds?: number
}): boolean {
  const { signature, requestId, dataId, secret } = input

  if (!signature || !requestId || !dataId || !secret) return false

  const parts = Object.fromEntries(
    signature.split(',').map(part => {
      const [key, value] = part.split('=')
      return [key?.trim(), value?.trim()]
    })
  )

  const ts = parts.ts
  const v1 = parts.v1

  if (!ts || !v1) return false

  const numericTs = Number(ts)
  if (!Number.isFinite(numericTs)) return false

  const timestampMs = numericTs > 1_000_000_000_000 ? numericTs : numericTs * 1000
  const toleranceMs = (input.toleranceSeconds ?? 300) * 1000

  if (Math.abs(Date.now() - timestampMs) > toleranceMs) return false

  const canonical = `id:${dataId};request-id:${requestId};ts:${ts};`
  const expected = createHmac('sha256', secret).update(canonical).digest('hex')

  const expectedBuffer = Buffer.from(expected, 'utf8')
  const receivedBuffer = Buffer.from(v1, 'utf8')

  if (expectedBuffer.length !== receivedBuffer.length) return false

  return timingSafeEqual(expectedBuffer, receivedBuffer)
}
