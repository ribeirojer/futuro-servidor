import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Menu } from 'lucide-react'
import { MobileMenu } from '@/components/mobile-menu'
import styles from './public-header.module.css'

const nav = [
  { label: 'Preparatórios', href: '/catalogo' },
  { label: 'Concursos', href: '/concursos' },
  { label: 'Como funciona', href: '/#como-funciona' },
  { label: 'Sobre', href: '/sobre' },
  { label: 'Dúvidas', href: '/faq' },
]

export type PublicHeaderProps = {
  isAuthenticated: boolean
}

export function PublicHeader({ isAuthenticated }: PublicHeaderProps) {
  const loginHref = isAuthenticated ? '/app' : '/entrar'
  const loginLabel = isAuthenticated ? 'Minha área' : 'Entrar'
  const ctaHref = isAuthenticated ? '/app' : '/catalogo'
  const ctaLabel = isAuthenticated ? 'Continuar estudando' : 'Começar agora'

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link href="/" className={styles.logo} aria-label="Futuro Servidor — início">
          <Image
            src="/brand/logo-compact-dark.svg"
            alt="Futuro Servidor"
            width={184}
            height={30}
            priority
          />
        </Link>

        <nav className={styles.nav} aria-label="Navegação principal">
          {nav.map((item) => (
            <Link key={item.href} href={item.href} className={styles.navLink}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className={styles.actions}>
          <Link href={loginHref} className={styles.loginLink}>
            {loginLabel}
          </Link>
          <Link href={ctaHref} className={styles.cta}>
            {ctaLabel} <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>

        <MobileMenu className={styles.mobileMenu}>
          <summary className={styles.mobileSummary}>
            <Menu size={16} aria-hidden="true" /> Menu
          </summary>
          <div className={styles.mobilePanel}>
            {nav.map((item) => (
              <Link key={item.href} href={item.href} className={styles.mobileLink}>
                {item.label}
              </Link>
            ))}
            <div className={styles.mobileDivider} />
            <Link href={loginHref} className={styles.mobileLink}>
              {loginLabel}
            </Link>
            <Link href={ctaHref} className={styles.mobileCta}>
              {ctaLabel}
            </Link>
          </div>
        </MobileMenu>
      </div>
    </header>
  )
}
