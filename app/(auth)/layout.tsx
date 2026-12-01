import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, Check, ShieldCheck } from 'lucide-react'
import { brand } from '@/lib/brand'
import styles from '@/components/auth/auth.module.css'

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
              <Check size={14} aria-hidden="true" /> Aulas em vídeo e PDFs
            </li>
            <li>
              <Check size={14} aria-hidden="true" /> Progresso salvo automaticamente
            </li>
            <li>
              <Check size={14} aria-hidden="true" /> Acesso por 12 meses
            </li>
          </ul>
        </div>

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
