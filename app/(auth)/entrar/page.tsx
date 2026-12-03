import type { Metadata } from 'next'
import { LoginForm } from '@/components/auth/login-form'
import { safeNext } from '@/lib/auth/next'
import type { AuthErrorCode } from '@/lib/auth/types'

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
  const initialErrorCode: AuthErrorCode | undefined =
    error === 'auth' ? 'auth' : error === 'google' ? 'google' : undefined

  return <LoginForm next={safeNext(next)} initialErrorCode={initialErrorCode} />
}
