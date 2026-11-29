import type { Metadata } from 'next'
import Link from 'next/link'
import { getOptionalUser } from '@/lib/auth/session'
import { ResetPasswordForm } from '@/components/auth/reset-password-form'
import styles from '@/components/auth/auth.module.css'

export const metadata: Metadata = {
  title: 'Criar nova senha',
  description: 'Defina uma nova senha para sua conta do Futuro Servidor.',
}

export default async function ResetPasswordPage() {
  const user = await getOptionalUser()

  if (!user) {
    return (
      <section className={styles.card}>
        <span className={styles.eyebrow}>Link expirado</span>
        <h1 className={styles.title}>Este link não está mais válido.</h1>
        <p className={styles.description}>
          Por segurança, os links de recuperação expiram. Solicite um novo para criar sua senha.
        </p>
        <p className={styles.switch}>
          <Link href="/recuperar-senha" className={styles.link}>
            Solicitar novo link
          </Link>
        </p>
      </section>
    )
  }

  return <ResetPasswordForm />
}
