import type { Metadata } from 'next'
import { RecoverForm } from '@/components/auth/recover-form'
import { safeNext } from '@/lib/auth/next'

export const metadata: Metadata = {
  title: 'Recuperar senha',
  description: 'Recupere o acesso à sua conta do Futuro Servidor.',
}

export default async function RecoverPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>
}) {
  const { next } = await searchParams

  return <RecoverForm next={safeNext(next)} />
}
