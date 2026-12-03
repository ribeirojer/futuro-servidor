import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, Check, ShieldCheck } from 'lucide-react'
import { brand } from '@/lib/brand'
import styles from '@/components/auth/auth.module.css'

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${styles.page} light-mode`}>
      <aside className={styles.brandPanel}>
        <Link href="/" className={styles.brandLogo} aria-label={`${brand.name} — início`}>
          <Image
            src="/brand/logo-compact-dark.svg"
            alt={brand.name}
            width={220}
            height={36}
            priority
          />
        </Link>

        <div className={styles.brandCopy}>
          <span className={styles.brandEyebrow}>ESCOLA DE QUEM VAI SERVIR</span>
          <h2 className={styles.brandTitle}>
            Sua cadeira está esperando<span>.</span>
          </h2>
          <p className={styles.brandText}>
            Entre para continuar seus estudos, retomar de onde parou e acompanhar sua
            preparação até a posse.
          </p>
          <ul className={styles.brandList}>
            <li>
              <Check size={14} aria-hidden="true" /> Aulas em vídeo e materiais em PDF
            </li>
            <li>
              <Check size={14} aria-hidden="true" /> Continue de onde parou
            </li>
            <li>
              <Check size={14} aria-hidden="true" /> 12 meses de acesso ao preparatório
            </li>
          </ul>
        </div>

        <svg
          className={styles.chairBackdrop}
          viewBox="70 30 180 240"
          aria-hidden="true"
          focusable="false"
        >
          <path
            className={styles.chairStroke}
            d="M132.5 256V106C132.5 81 117.5 64 97.5 64"
            strokeWidth="16"
          />
          <path className={styles.chairStroke} d="M132.5 176H222.5" strokeWidth="18" />
          <path className={styles.chairStroke} d="M222.5 176V256" strokeWidth="16" />
          <circle className={styles.chairDot} cx="177.5" cy="128" r="21" />
        </svg>

        <div className={styles.brandFooter}>
          <ShieldCheck size={15} aria-hidden="true" /> Do edital à posse, com direção.
        </div>
      </aside>

      <main className={styles.formPanel}>
        <div className={styles.mobileBrand}>
          <Link href="/" aria-label={`${brand.name} — início`}>
            <Image src="/brand/logo-compact.svg" alt={brand.name} width={190} height={31} priority />
          </Link>
        </div>

        {children}

        <Link href="/" className={styles.backLink}>
          <ArrowLeft size={14} aria-hidden="true" /> Voltar para a home
        </Link>
      </main>
    </div>
  )
}
