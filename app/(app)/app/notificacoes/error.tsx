'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { ArrowLeft, RefreshCw } from 'lucide-react'
import { ErrorState } from '@/components/patterns/state-panel'
import styles from './notificacoes.module.css'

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
    <main className={styles.errorPage}>
      <div className={styles.errorCard}>
        <ErrorState
          icon={<RefreshCw size={20} aria-hidden="true" />}
          title="Não foi possível carregar suas notificações."
          description="Tente novamente. Se o problema continuar, fale com o suporte."
          action={
            <button type="button" className="ds-button ds-button--primary" onClick={reset}>
              <RefreshCw size={15} aria-hidden="true" /> Tentar novamente
            </button>
          }
        />
        <div className={styles.errorActions}>
          <Link href="/app" className="ds-button ds-button--ghost ds-button--sm">
            <ArrowLeft size={14} aria-hidden="true" /> Voltar para a sala de estudos
          </Link>
        </div>
      </div>
    </main>
  )
}
