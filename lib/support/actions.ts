'use server'

import { revalidatePath } from 'next/cache'
import { requireUser } from '@/lib/auth/session'
import { sendContactEmail } from '@/lib/email/contact'
import { createClient } from '@/lib/supabase/server'
import { supportCategories, supportCategoryLabel } from '@/lib/support/categories'

export type SupportActionState = {
  error?: string
  success?: string
}

const requestWindowMs = 60 * 60 * 1000
const requestLimit = 5
const requestAttempts = new Map<string, { count: number; resetAt: number }>()

function allowRequest(userId: string) {
  const now = Date.now()
  const entry = requestAttempts.get(userId)

  if (!entry || entry.resetAt <= now) {
    requestAttempts.set(userId, { count: 1, resetAt: now + requestWindowMs })
    return true
  }

  if (entry.count >= requestLimit) return false

  entry.count += 1
  return true
}

export async function createSupportRequest(
  _previousState: SupportActionState,
  formData: FormData
): Promise<SupportActionState> {
  const user = await requireUser('/app/suporte')
  const category = String(formData.get('category') ?? '').trim()
  const subject = String(formData.get('subject') ?? '').trim()
  const message = String(formData.get('message') ?? '').trim()

  if (!supportCategories.some((item) => item.id === category)) {
    return { error: 'Escolha um assunto.' }
  }

  if (subject.length < 3) {
    return { error: 'Resuma o assunto em pelo menos 3 caracteres.' }
  }

  if (subject.length > 120) {
    return { error: 'O assunto deve ter no máximo 120 caracteres.' }
  }

  if (message.length < 10) {
    return { error: 'Escreva pelo menos 10 caracteres para contextualizar o pedido.' }
  }

  if (message.length > 4000) {
    return { error: 'A mensagem deve ter no máximo 4.000 caracteres.' }
  }

  if (!allowRequest(user.id)) {
    return {
      error: 'Você abriu várias solicitações em pouco tempo. Aguarde alguns minutos.',
    }
  }

  const supabase = await createClient()
  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, email')
    .eq('id', user.id)
    .maybeSingle()

  const { data: request, error } = await supabase
    .from('support_requests')
    .insert({
      user_id: user.id,
      category: category as (typeof supportCategories)[number]['id'],
      subject,
      message,
      status: 'open',
    })
    .select('id')
    .single()

  if (error) {
    console.error('Falha ao abrir solicitação de suporte:', error)
    return { error: 'Não foi possível abrir a solicitação. Tente novamente.' }
  }

  const name = profile?.full_name?.trim() || user.email?.split('@')[0] || 'Aluno'
  const email = profile?.email || user.email || ''

  if (email) {
    const sent = await sendContactEmail({
      name,
      email,
      topic: `Suporte · ${supportCategoryLabel(category)}`,
      message: [
        `Nova solicitação de suporte #${request.id.slice(0, 8)}`,
        '',
        `Aluno: ${name}`,
        `E-mail da conta: ${email}`,
        `Assunto: ${subject}`,
        `Categoria: ${supportCategoryLabel(category)}`,
        `Solicitação: ${request.id}`,
        '',
        message,
      ].join('\n'),
    })

    if (!sent) {
      console.error('Solicitação criada, mas o e-mail de aviso não foi enviado:', request.id)
    }
  }

  revalidatePath('/app/suporte')

  return {
    success:
      'Solicitação aberta. Acompanhe o status nesta página; a resposta chega pelo e-mail da conta.',
  }
}
