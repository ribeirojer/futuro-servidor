'use server'

import { redirect } from 'next/navigation'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { safeNext } from '@/lib/auth/next'
import type { AuthState } from '@/lib/auth/types'

const emailSchema = z
  .string()
  .trim()
  .min(1, 'Informe seu e-mail.')
  .email('Informe um e-mail válido.')

const passwordSchema = z
  .string()
  .min(8, 'A senha precisa ter pelo menos 8 caracteres.')

const credentialsSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
})

function firstError(error: z.ZodError) {
  return error.issues[0]?.message ?? 'Dados inválidos. Revise os campos.'
}

function getBaseUrl() {
  return (process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000').replace(/\/$/, '')
}

export async function signIn(_prevState: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = credentialsSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  })

  if (!parsed.success) {
    return { error: firstError(parsed.error) }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword(parsed.data)

  if (error) {
    return {
      error:
        error.message === 'Invalid login credentials'
          ? 'E-mail ou senha inválidos.'
          : 'Não foi possível entrar. Tente novamente.',
    }
  }

  redirect(safeNext(formData.get('next')))
}

export async function signUp(_prevState: AuthState, formData: FormData): Promise<AuthState> {
  const schema = z.object({
    fullName: z.string().trim().min(2, 'Informe seu nome completo.'),
    email: emailSchema,
    password: passwordSchema,
  })

  const parsed = schema.safeParse({
    fullName: formData.get('fullName'),
    email: formData.get('email'),
    password: formData.get('password'),
  })

  if (!parsed.success) {
    return { error: firstError(parsed.error) }
  }

  if (formData.get('terms') !== 'on') {
    return { error: 'Você precisa aceitar os Termos de Uso e a Política de Privacidade.' }
  }

  const supabase = await createClient()
  const next = safeNext(formData.get('next'))
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        full_name: parsed.data.fullName,
      },
      emailRedirectTo: `${getBaseUrl()}/auth/callback?next=${encodeURIComponent(next)}`,
    },
  })

  if (error) {
    return {
      error:
        error.message.toLowerCase().includes('already')
          ? 'Este e-mail já está cadastrado. Tente entrar.'
          : 'Não foi possível criar sua conta. Tente novamente.',
    }
  }

  if (data.session) {
    redirect(next)
  }

  return {
    message:
      'Conta criada. Enviamos um link de confirmação para o seu e-mail. Depois de confirmar, você já pode entrar.',
  }
}

export async function signInWithGoogle(formData: FormData) {
  const supabase = await createClient()
  const next = safeNext(formData.get('next'))
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${getBaseUrl()}/auth/callback?next=${encodeURIComponent(next)}`,
    },
  })

  if (error || !data.url) {
    redirect('/entrar?error=google')
  }

  redirect(data.url)
}

export async function requestPasswordReset(
  _prevState: AuthState,
  formData: FormData
): Promise<AuthState> {
  const parsed = emailSchema.safeParse(formData.get('email'))

  if (!parsed.success) {
    return { error: firstError(parsed.error) }
  }

  const supabase = await createClient()
  await supabase.auth.resetPasswordForEmail(parsed.data, {
    redirectTo: `${getBaseUrl()}/auth/callback?next=/redefinir-senha`,
  })

  return {
    message:
      'Se este e-mail estiver cadastrado, enviaremos um link para você criar uma nova senha.',
  }
}

export async function updatePassword(
  _prevState: AuthState,
  formData: FormData
): Promise<AuthState> {
  const schema = z.object({
    password: passwordSchema,
    confirmPassword: z.string(),
  })

  const parsed = schema.safeParse({
    password: formData.get('password'),
    confirmPassword: formData.get('confirmPassword'),
  })

  if (!parsed.success) {
    return { error: firstError(parsed.error) }
  }

  if (parsed.data.password !== parsed.data.confirmPassword) {
    return { error: 'As senhas não coincidem.' }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password })

  if (error) {
    return { error: 'Não foi possível alterar a senha. O link pode ter expirado.' }
  }

  redirect('/app')
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/')
}
