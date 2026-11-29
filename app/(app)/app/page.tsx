import { redirect } from 'next/navigation'
import { StudentDashboard } from '@/components/student-dashboard'
import { createClient } from '@/lib/supabase/server'

export default async function StudentHomePage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/entrar?next=/app')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, email')
    .eq('id', user.id)
    .maybeSingle()

  const name = profile?.full_name?.trim() || user.email?.split('@')[0] || 'Aluno'
  const email = profile?.email || user.email || ''

  return <StudentDashboard user={{ name, email }} />
}
