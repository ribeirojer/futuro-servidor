'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { requireAdmin } from '@/lib/auth/admin'
import { supportStatuses, supportStatusLabel } from './categories'

export async function updateSupportRequestStatusAction(formData: FormData) {
  const { supabase } = await requireAdmin('/admin/suporte')
  const requestId = String(formData.get('requestId') ?? '').trim()
  const status = String(formData.get('status') ?? '').trim()

  if (!z.string().uuid().safeParse(requestId).success) {
    redirect('/admin/suporte?erro=Solicita%C3%A7%C3%A3o%20inv%C3%A1lida.')
  }

  if (!supportStatuses.some((item) => item.id === status)) {
    redirect('/admin/suporte?erro=Status%20inv%C3%A1lido.')
  }

  const resolvedAt =
    status === 'resolved' || status === 'closed' ? new Date().toISOString() : null

  const { data, error } = await supabase
    .from('support_requests')
    .update({
      status: status as (typeof supportStatuses)[number]['id'],
      resolved_at: resolvedAt,
    })
    .eq('id', requestId)
    .select('id')
    .maybeSingle()

  if (error || !data) {
    console.error('Falha ao atualizar solicitação de suporte:', error)
    redirect('/admin/suporte?erro=N%C3%A3o%20foi%20poss%C3%ADvel%20atualizar%20a%20solicita%C3%A7%C3%A3o.')
  }

  revalidatePath('/admin/suporte')
  revalidatePath('/app/suporte')
  redirect(
    `/admin/suporte?salvo=${encodeURIComponent(
      `Solicitação marcada como ${supportStatusLabel(status).toLowerCase()}.`
    )}`
  )
}
