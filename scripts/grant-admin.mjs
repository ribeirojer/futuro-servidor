import { createClient } from '@supabase/supabase-js'

const email = process.argv[2]?.trim().toLowerCase()

if (!email) {
  console.error('Uso: pnpm admin:grant <email>')
  process.exit(1)
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!url || !serviceRoleKey) {
  console.error('NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY são obrigatórios.')
  process.exit(1)
}

const admin = createClient(url, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
})

const { data: profile, error: profileError } = await admin
  .from('profiles')
  .select('id, email, role')
  .eq('email', email)
  .maybeSingle()

if (profileError) {
  console.error('Erro ao consultar o perfil:', profileError.message)
  process.exit(1)
}

if (!profile) {
  console.error('Perfil não encontrado. Crie a conta no site antes de conceder o acesso.')
  process.exit(1)
}

if (profile.role === 'admin') {
  console.log(`${profile.email} já é administrador.`)
  process.exit(0)
}

const { error: confirmError } = await admin.auth.admin.updateUserById(profile.id, {
  email_confirm: true,
})

if (confirmError) {
  console.error('Erro ao confirmar o e-mail:', confirmError.message)
  process.exit(1)
}

const { error } = await admin
  .from('profiles')
  .update({ role: 'admin', updated_at: new Date().toISOString() })
  .eq('id', profile.id)

if (error) {
  console.error('Erro ao promover o perfil:', error.message)
  process.exit(1)
}

console.log(`${profile.email} confirmado e promovido a administrador. Acesse /admin.`)
