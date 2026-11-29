import 'server-only'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export type AdminProfile = {
  full_name: string
  email: string
  role: 'admin' | 'student'
}

export async function getAdminProfile() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, email, role')
    .eq('id', user.id)
    .maybeSingle<AdminProfile>()

  if (profile?.role !== 'admin') return null

  return { user, profile, supabase }
}

export async function requireAdmin(next = '/admin') {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect(`/entrar?next=${encodeURIComponent(next)}`)
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, email, role')
    .eq('id', user.id)
    .maybeSingle<AdminProfile>()

  if (profile?.role !== 'admin') {
    redirect('/app?acesso=restrito')
  }

  return { user, profile, supabase }
}
