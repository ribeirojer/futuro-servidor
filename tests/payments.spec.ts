import { createHmac } from 'node:crypto'
import { expect, test } from '@playwright/test'
import { verifyMercadoPagoSignature } from '../lib/payments/webhook'

test('valida a assinatura HMAC do webhook do Mercado Pago', () => {
  const secret = 'test-secret'
  const dataId = '123456789'
  const requestId = 'request-1'
  const ts = Math.floor(Date.now() / 1000).toString()
  const canonical = `id:${dataId};request-id:${requestId};ts:${ts};`
  const v1 = createHmac('sha256', secret).update(canonical).digest('hex')

  expect(
    verifyMercadoPagoSignature({
      signature: `ts=${ts},v1=${v1}`,
      requestId,
      dataId,
      secret,
    })
  ).toBe(true)

  expect(
    verifyMercadoPagoSignature({
      signature: `ts=${ts},v1=deadbeef`,
      requestId,
      dataId,
      secret,
    })
  ).toBe(false)

  expect(
    verifyMercadoPagoSignature({
      signature: `ts=${ts},v1=${v1}`,
      requestId,
      dataId,
      secret: 'outro-secret',
    })
  ).toBe(false)

  const oldTs = String(Math.floor(Date.now() / 1000) - 3600)
  const oldCanonical = `id:${dataId};request-id:${requestId};ts:${oldTs};`
  const oldV1 = createHmac('sha256', secret).update(oldCanonical).digest('hex')

  expect(
    verifyMercadoPagoSignature({
      signature: `ts=${oldTs},v1=${oldV1}`,
      requestId,
      dataId,
      secret,
    })
  ).toBe(false)
})

test('cron de reconciliação exige segredo', async ({ request }) => {
  const response = await request.get('/api/cron/reconcile-orders')
  expect(response.status()).toBe(401)
})
