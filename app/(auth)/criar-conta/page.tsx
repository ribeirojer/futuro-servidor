import type { Metadata } from 'next'
import { SignUpForm } from '@/components/auth/signup-form'
import { safeNext } from '@/lib/auth/next'

export const metadata: Metadata = {
  title: 'Criar conta',
  description: 'Crie sua conta no Futuro Servidor e comece sua preparação.',
}

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>
}) {
  const { next } = await searchParams

  return <SignUpForm next={safeNext(next)} />
}
