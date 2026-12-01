import 'server-only'

import { createAdminClient } from '@/lib/supabase/admin'
import { sendNewsletterConfirmation, sendNewsletterWelcome } from '@/lib/email/newsletter'

const tokenPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export type SubscribeResult =
  | { status: 'pending' | 'already'; message: string }
  | { status: 'error'; message: string }

export type ConfirmationState = 'pending' | 'confirmed' | 'unsubscribed' | 'invalid'

export async function subscribeNewsletter(input: {
  email: string
  source: string
}): Promise<SubscribeResult> {
  const email = input.email.trim().toLowerCase()
  const admin = createAdminClient()

  try {
    const { data: existing, error: readError } = await admin
      .from('newsletter_subscribers')
      .select('status')
      .eq('email', email)
      .maybeSingle()

    if (readError) throw readError

    if (existing?.status === 'confirmed') {
      return {
        status: 'already',
        message: 'Este e-mail já está inscrito. Você receberá os próximos avisos.',
      }
    }

    const confirmationToken = crypto.randomUUID()
    const now = new Date().toISOString()

    const { error: writeError } = await admin.from('newsletter_subscribers').upsert(
      {
        email,
        status: 'pending',
        source: input.source,
        consent_at: now,
        confirmed_at: null,
        unsubscribed_at: null,
        confirmation_token: confirmationToken,
      },
      { onConflict: 'email' }
    )

    if (writeError) throw writeError

    const sent = await sendNewsletterConfirmation({ to: email, token: confirmationToken })

    if (!sent) {
      return {
        status: 'error',
        message:
          'Não foi possível enviar o e-mail de confirmação agora. Tente novamente em alguns minutos.',
      }
    }

    return {
      status: 'pending',
      message: 'Confira seu e-mail e confirme a inscrição para receber o checklist.',
    }
  } catch (error) {
    console.error('[newsletter] Falha ao inscrever:', error)
    return {
      status: 'error',
      message: 'Não foi possível concluir a inscrição agora. Tente novamente.',
    }
  }
}

export async function getConfirmationState(token: string): Promise<ConfirmationState> {
  if (!tokenPattern.test(token)) return 'invalid'

  try {
    const admin = createAdminClient()
    const { data, error } = await admin
      .from('newsletter_subscribers')
      .select('status')
      .eq('confirmation_token', token)
      .maybeSingle()

    if (error) throw error
    if (!data) return 'invalid'

    return data.status
  } catch (error) {
    console.error('[newsletter] Falha ao consultar confirmação:', error)
    return 'invalid'
  }
}

export async function confirmNewsletter(
  token: string
): Promise<'confirmed' | 'already' | 'unsubscribed' | 'invalid'> {
  if (!tokenPattern.test(token)) return 'invalid'

  try {
    const admin = createAdminClient()
    const { data, error } = await admin
      .from('newsletter_subscribers')
      .select('id, status, email, unsubscribe_token')
      .eq('confirmation_token', token)
      .maybeSingle()

    if (error) throw error
    if (!data) return 'invalid'
    if (data.status === 'confirmed') return 'already'
    if (data.status === 'unsubscribed') return 'unsubscribed'

    const { error: updateError } = await admin
      .from('newsletter_subscribers')
      .update({
        status: 'confirmed',
        confirmed_at: new Date().toISOString(),
      })
      .eq('id', data.id)

    if (updateError) throw updateError

    await sendNewsletterWelcome({
      to: data.email,
      unsubscribeToken: data.unsubscribe_token,
    })

    return 'confirmed'
  } catch (error) {
    console.error('[newsletter] Falha ao confirmar inscrição:', error)
    return 'invalid'
  }
}

export async function unsubscribeNewsletter(token: string): Promise<boolean> {
  if (!tokenPattern.test(token)) return false

  try {
    const admin = createAdminClient()
    const { error, count } = await admin
      .from('newsletter_subscribers')
      .update(
        {
          status: 'unsubscribed',
          unsubscribed_at: new Date().toISOString(),
        },
        { count: 'exact' }
      )
      .eq('unsubscribe_token', token)

    if (error) throw error
    return Boolean(count)
  } catch (error) {
    console.error('[newsletter] Falha ao descadastrar:', error)
    return false
  }
}
