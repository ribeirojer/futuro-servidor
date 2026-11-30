'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { ArrowLeft, RefreshCw } from 'lucide-react'
import { ErrorState } from '@/components/patterns/state-panel'
import styles from './configuracoes.module.css'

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
    <div className={styles.errorPanel}>
      <ErrorState
        icon={<RefreshCw size={20} aria-hidden="true" />}
        title="Não foi possível carregar as configurações."
        description="Tente novamente. Se o problema continuar, verifique os logs do projeto."
        action={
          <button type="button" className="ds-button ds-button--primary" onClick={reset}>
            <RefreshCw size={15} aria-hidden="true" /> Tentar novamente
          </button>
        }
      />
      <div className={styles.actions}>
        <Link href="/admin" className="ds-button ds-button--ghost ds-button--sm">
          <ArrowLeft size={14} aria-hidden="true" /> Voltar para o painel
        </Link>
      </div>
    </div>
  )
}
