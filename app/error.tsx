'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { ArrowLeft, RefreshCw } from 'lucide-react'
import { ErrorState } from '@/components/patterns/state-panel'
import { brand } from '@/lib/brand'
import styles from './error.module.css'

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main className={styles.page}>
      <div className={styles.card}>
        <span className={styles.brand}>{brand.name}</span>
        <ErrorState
          icon={<RefreshCw size={20} aria-hidden="true" />}
          title="Algo saiu do plano."
          description="Não foi possível carregar esta página. Tente novamente; se o problema continuar, fale com o suporte."
          action={
            <button type="button" className="ds-button ds-button--primary" onClick={reset}>
              <RefreshCw size={15} aria-hidden="true" /> Tentar novamente
            </button>
          }
        />
        <div className={styles.actions}>
          <Link href="/" className="ds-button ds-button--ghost ds-button--sm">
            <ArrowLeft size={14} aria-hidden="true" /> Voltar para a home
          </Link>
          <a href={`mailto:${brand.supportEmail}`} className={styles.support}>
            {brand.supportEmail}
          </a>
        </div>
      </div>
    </main>
  )
}
