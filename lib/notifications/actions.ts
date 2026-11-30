'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireUser } from '@/lib/auth/session'
import { createClient } from '@/lib/supabase/server'

export async function markNotificationsReadAction(formData: FormData) {
  const user = await requireUser('/app/notificacoes')
  const rawKeys = String(formData.get('keys') ?? '')

  let parsed: unknown
  try {
    parsed = JSON.parse(rawKeys)
  } catch {
    redirect('/app/notificacoes')
  }

  if (!Array.isArray(parsed)) {
    redirect('/app/notificacoes')
  }

  const keys = parsed
    .filter((key): key is string => typeof key === 'string')
    .map((key) => key.trim())
    .filter((key) => key.length > 0 && key.length <= 200)
    .slice(0, 100)

  if (keys.length === 0) {
    redirect('/app/notificacoes')
  }

  const supabase = await createClient()
  const { error } = await supabase.from('notification_reads').upsert(
    keys.map((key) => ({
      user_id: user.id,
      notification_key: key,
    })),
    { onConflict: 'user_id,notification_key', ignoreDuplicates: true }
  )

  if (error) {
    console.error('Falha ao marcar notificações como lidas:', error)
    redirect('/app/notificacoes?erro=1')
  }

  revalidatePath('/app/notificacoes')
  redirect('/app/notificacoes?lidas=1')
}
