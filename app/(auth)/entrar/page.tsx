import type { Metadata } from 'next'
import { LoginForm } from '@/components/auth/login-form'
import { safeNext } from '@/lib/auth/next'

export const metadata: Metadata = {
  title: 'Entrar',
  description: 'Entre na sua conta do Futuro Servidor e continue sua preparação.',
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>
}) {
  const { next, error } = await searchParams
  const initialError =
    error === 'auth'
      ? 'Não foi possível concluir o acesso. Tente novamente.'
      : error === 'google'
        ? 'Não foi possível entrar com Google. Use e-mail ou tente novamente.'
        : undefined

  return <LoginForm next={safeNext(next)} initialError={initialError} />
}
