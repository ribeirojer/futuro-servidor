'use server'

import { headers } from 'next/headers'
import { z } from 'zod'
import { brand } from '@/lib/brand'
import { sendContactEmail } from '@/lib/email/contact'
import { contactTopics } from './topics'

export type ContactActionState = {
  error?: string
  success?: boolean
  message?: string
  sentAt?: number
}

const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Informe seu nome para que possamos responder.')
    .max(80, 'O nome deve ter no máximo 80 caracteres.'),
  email: z
    .string()
    .trim()
    .min(1, 'Informe seu e-mail.')
    .email('Informe um e-mail válido.')
    .max(254, 'O e-mail deve ter no máximo 254 caracteres.'),
  topic: z.enum(contactTopics, { message: 'Escolha um assunto.' }),
  message: z
    .string()
    .trim()
    .min(20, 'Escreva pelo menos 20 caracteres para contextualizar sua mensagem.')
    .max(2000, 'A mensagem deve ter no máximo 2.000 caracteres.'),
})

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000
const RATE_LIMIT_MAX = 3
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

  if (entry.count >= (key === 'unknown' ? 10 : RATE_LIMIT_MAX)) {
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

export async function submitContactMessage(
  _previousState: ContactActionState,
  formData: FormData
): Promise<ContactActionState> {
  // Campo invisível para pessoas; se preenchido, o envio é descartado em silêncio.
  if (String(formData.get('website') ?? '').trim()) {
    return {
      success: true,
      message: 'Mensagem recebida. Respondemos pelo e-mail informado.',
      sentAt: Date.now(),
    }
  }

  const parsed = contactSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    topic: formData.get('topic'),
    message: formData.get('message'),
  })

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? 'Revise os campos e tente novamente.',
    }
  }

  if (!allowAttempt(await getClientKey())) {
    return {
      error: `Você enviou várias mensagens em sequência. Aguarde alguns minutos ou escreva direto para ${brand.supportEmail}.`,
    }
  }

  const sent = await sendContactEmail(parsed.data)

  if (!sent) {
    return {
      error: `Não foi possível enviar sua mensagem agora. Tente novamente ou escreva direto para ${brand.supportEmail}.`,
    }
  }

  return {
    success: true,
    message: 'Mensagem enviada. Respondemos pelo e-mail informado.',
    sentAt: Date.now(),
  }
}
