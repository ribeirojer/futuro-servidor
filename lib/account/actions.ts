'use server'

import { redirect } from 'next/navigation'
import { requireUser } from '@/lib/auth/session'
import { brand } from '@/lib/brand'
import { sendContactEmail } from '@/lib/email/contact'
import { createClient } from '@/lib/supabase/server'

export type SecurityActionState = {
  error?: string
  success?: string
}

const deletionRequestWindowMs = 10 * 60 * 1000
const deletionRequests = new Map<string, number>()

export async function changePassword(
  _previousState: SecurityActionState,
  formData: FormData
): Promise<SecurityActionState> {
  const user = await requireUser('/app/seguranca')
  const provider = user.app_metadata.provider ?? 'email'

  if (provider !== 'email') {
    return {
      error: 'Sua conta usa login social. Gerencie a senha no provedor de acesso.',
    }
  }

  const currentPassword = String(formData.get('currentPassword') ?? '')
  const password = String(formData.get('password') ?? '')
  const confirmPassword = String(formData.get('confirmPassword') ?? '')

  if (currentPassword.length === 0) {
    return { error: 'Informe sua senha atual.' }
  }

  if (password.length < 8) {
    return { error: 'A nova senha precisa ter pelo menos 8 caracteres.' }
  }

  if (password !== confirmPassword) {
    return { error: 'A confirmação não confere com a nova senha.' }
  }

  if (!user.email) {
    return { error: 'Não foi possível identificar o e-mail da conta.' }
  }

  const supabase = await createClient()
  const { error: verifyError } = await supabase.auth.signInWithPassword({
    email: user.email,
    password: currentPassword,
  })

  if (verifyError) {
    return { error: 'A senha atual está incorreta.' }
  }

  const { error: updateError } = await supabase.auth.updateUser({ password })

  if (updateError) {
    console.error('Falha ao atualizar senha:', updateError)
    return {
      error:
        'Não foi possível atualizar a senha. Tente uma senha diferente e com pelo menos 8 caracteres.',
    }
  }

  const { error: signOutError } = await supabase.auth.signOut({ scope: 'others' })

  if (signOutError) {
    console.error('Falha ao encerrar outras sessões:', signOutError)
    return {
      success:
        'Senha atualizada. Não foi possível encerrar as outras sessões automaticamente; use o botão de sessões.',
    }
  }

  return { success: 'Senha atualizada. As outras sessões foram encerradas.' }
}

export async function signOutOtherSessionsAction() {
  await requireUser('/app/seguranca')
  const supabase = await createClient()
  const { error } = await supabase.auth.signOut({ scope: 'others' })

  if (error) {
    console.error('Falha ao encerrar outras sessões:', error)
    redirect(
      `/app/seguranca?erro=${encodeURIComponent(
        'Não foi possível encerrar as outras sessões. Tente novamente.'
      )}`
    )
  }

  redirect('/app/seguranca?salvo=sessoes')
}

export async function requestAccountDeletion(
  _previousState: SecurityActionState,
  formData: FormData
): Promise<SecurityActionState> {
  const user = await requireUser('/app/seguranca')

  if (formData.get('confirm') !== 'on') {
    return {
      error: 'Confirme que entende que a solicitação será analisada pela equipe.',
    }
  }

  const lastRequest = deletionRequests.get(user.id)
  if (lastRequest && Date.now() - lastRequest < deletionRequestWindowMs) {
    return {
      error: 'Já recebemos uma solicitação recente. Aguarde alguns minutos antes de repetir.',
    }
  }

  const supabase = await createClient()
  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, email')
    .eq('id', user.id)
    .maybeSingle()

  const name = profile?.full_name?.trim() || user.email?.split('@')[0] || 'Aluno'
  const email = profile?.email || user.email || ''
  const reason = String(formData.get('reason') ?? '').trim().slice(0, 1000)

  if (!email) {
    return {
      error: `Não foi possível identificar seu e-mail. Fale com ${brand.supportEmail}.`,
    }
  }

  const sent = await sendContactEmail({
    name,
    email,
    topic: 'Privacidade e LGPD',
    message: [
      'Solicitação de exclusão de conta enviada pela área de segurança.',
      '',
      `Aluno: ${name}`,
      `E-mail da conta: ${email}`,
      `ID do usuário: ${user.id}`,
      `Data da solicitação: ${new Date().toISOString()}`,
      '',
      reason ? `Motivo informado: ${reason}` : 'Motivo não informado.',
      '',
      'A pessoa confirmou o pedido em /app/seguranca. Verifique pedidos, obrigações de retenção e o histórico antes de concluir.',
    ].join('\n'),
  })

  if (!sent) {
    return {
      error: `Não foi possível registrar a solicitação agora. Tente novamente ou escreva para ${brand.supportEmail}.`,
    }
  }

  deletionRequests.set(user.id, Date.now())

  return {
    success:
      'Solicitação enviada. A equipe vai confirmar a identidade e orientar sobre a exclusão e os registros que precisam ser mantidos.',
  }
}
