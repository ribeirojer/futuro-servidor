'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { confirmNewsletter, subscribeNewsletter } from './service'
import type { NewsletterActionState } from './types'

const newsletterSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Informe seu e-mail.')
    .email('Informe um e-mail válido.')
    .max(254, 'O e-mail deve ter no máximo 254 caracteres.'),
  source: z.enum(['home', 'blog'], { message: 'Origem inválida.' }),
  consent: z.literal('on', {
    message: 'Confirme que você quer receber os avisos para continuar.',
  }),
})

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000
const RATE_LIMIT_MAX = 5
const attempts = new Map<string, { count: number; resetAt: number }>()

function allowAttempt(key: string) {
  const now = Date.now()
  const entry = attempts.get(key)

  if (!entry || entry.resetAt <= now) {
    if (attempts.size > 1000) {
      for (const [storedKey, stored] of attempts) {
        if (stored.resetAt <= now) attempts.delete(storedKey)
      }
    }

    attempts.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS })
    return true
  }

  if (entry.count >= (key === 'unknown' ? 15 : RATE_LIMIT_MAX)) {
    return false
  }

  entry.count += 1
  return true
}

async function getClientKey() {
  const requestHeaders = await headers()
  const realIp = requestHeaders.get('x-real-ip')

  if (realIp) return realIp

  const forwarded = requestHeaders.get('x-forwarded-for')
  const lastIp = forwarded?.split(',').at(-1)?.trim()

  return lastIp || 'unknown'
}

export async function subscribeNewsletterAction(
  _previousState: NewsletterActionState,
  formData: FormData
): Promise<NewsletterActionState> {
  // Campo invisível para pessoas; se preenchido, o envio é descartado em silêncio.
  if (String(formData.get('website') ?? '').trim()) {
    return {
      success: true,
      message: 'Confira seu e-mail e confirme a inscrição para receber o checklist.',
      sentAt: Date.now(),
    }
  }

  const parsed = newsletterSchema.safeParse({
    email: formData.get('email'),
    source: formData.get('source'),
    consent: formData.get('consent'),
  })

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? 'Revise o e-mail e o consentimento.',
    }
  }

  if (!allowAttempt(await getClientKey())) {
    return {
      error: 'Você fez várias tentativas em sequência. Aguarde alguns minutos e tente de novo.',
    }
  }

  const result = await subscribeNewsletter({
    email: parsed.data.email,
    source: parsed.data.source,
  })

  if (result.status === 'error') {
    return { error: result.message }
  }

  return {
    success: true,
    message: result.message,
    sentAt: Date.now(),
  }
}

export async function confirmNewsletterAction(formData: FormData) {
  const token = String(formData.get('token') ?? '')
  const result = await confirmNewsletter(token)

  if (result === 'confirmed' || result === 'already') {
    redirect('/newsletter/confirmado')
  }

  if (result === 'unsubscribed') {
    redirect('/newsletter/confirmar?status=cancelado')
  }

  redirect('/newsletter/confirmar?status=invalido')
}
