import type { Metadata } from 'next'
import Link from 'next/link'
import { getOptionalUser } from '@/lib/auth/session'
import { safeNext } from '@/lib/auth/next'
import { ResetPasswordForm } from '@/components/auth/reset-password-form'
import styles from '@/components/auth/auth.module.css'

export const metadata: Metadata = {
  title: 'Criar nova senha',
  description: 'Defina uma nova senha para sua conta do Futuro Servidor.',
}

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>
}) {
  const { next } = await searchParams
  const destination = safeNext(next)
  const user = await getOptionalUser()
  const recoverHref = `/recuperar-senha?next=${encodeURIComponent(destination)}`

  if (!user) {
    return (
      <section className={styles.card}>
        <span className={styles.eyebrow}>Link expirado</span>
        <h1 className={styles.title}>Este link não está mais válido.</h1>
        <p className={styles.description}>
          Por segurança, os links de recuperação expiram. Solicite um novo para criar sua senha.
        </p>
        <p className={styles.switch}>
          <Link href={recoverHref} className={styles.link}>
            Solicitar novo link
          </Link>
        </p>
      </section>
    )
  }

  return <ResetPasswordForm next={destination} />
}
