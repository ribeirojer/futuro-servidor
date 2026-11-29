import type { Metadata } from 'next'
import { RecoverForm } from '@/components/auth/recover-form'

export const metadata: Metadata = {
  title: 'Recuperar senha',
  description: 'Recupere o acesso à sua conta do Futuro Servidor.',
}

export default function RecoverPasswordPage() {
  return <RecoverForm />
}
