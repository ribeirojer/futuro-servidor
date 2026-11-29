'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { CatalogPage } from '@/components/catalog-page'
import type { CatalogExam } from '@/lib/catalog-types'
import styles from './catalog-route.module.css'

export function CatalogRoute({
  exams,
  isAuthenticated,
}: {
  exams: CatalogExam[]
  isAuthenticated: boolean
}) {
  const router = useRouter()
  const catalogNext = encodeURIComponent('/catalogo')

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link href="/" className={styles.logo} aria-label="Futuro Servidor — início">
          <Image src="/brand/logo-dark.svg" alt="Futuro Servidor" width={220} height={62} priority />
        </Link>
        <div className={styles.actions}>
          <Link href="/" className={styles.back}>
            <ArrowLeft size={14} aria-hidden="true" /> Voltar para a home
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
      <main className={styles.content}>
        <CatalogPage
          exams={exams}
          onAccess={() => router.push(isAuthenticated ? '/app' : `/entrar?next=${catalogNext}`)}
          isAuthenticated={isAuthenticated}
          onRequireAuth={() => router.push(`/entrar?next=${catalogNext}`)}
        />
      </main>
    </div>
  )
}
