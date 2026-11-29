import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import styles from './public-header.module.css'

export type PublicHeaderProps = {
  isAuthenticated: boolean
  backHref?: string
  backLabel?: string
}

export function PublicHeader({
  isAuthenticated,
  backHref = '/',
  backLabel = 'Voltar para a home',
}: PublicHeaderProps) {
  return (
    <header className={styles.header}>
      <Link href="/" className={styles.logo} aria-label="Futuro Servidor — início">
        <Image src="/brand/logo-dark.svg" alt="Futuro Servidor" width={220} height={62} priority />
      </Link>
      <div className={styles.actions}>
        <Link href={backHref} className={styles.back}>
          <ArrowLeft size={14} aria-hidden="true" /> {backLabel}
        </Link>
        {isAuthenticated ? (
          <Link href="/app" className={styles.cta}>
            Minha área
          </Link>
        ) : (
          <>
            <Link href="/entrar" className={styles.login}>
              Entrar
            </Link>
            <Link href="/criar-conta" className={styles.cta}>
              Criar conta
            </Link>
          </>
        )}
      </div>
    </header>
  )
}
