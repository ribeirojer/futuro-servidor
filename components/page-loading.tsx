import { CourseCardSkeleton } from '@/components/patterns/loading-state'
import styles from './page-loading.module.css'

export function PageLoading() {
  return (
    <main className={styles.page} role="status" aria-live="polite">
      <span className="ds-sr-only">Carregando página…</span>
      <div className={styles.content} aria-hidden="true">
        <div className={styles.header}>
          <div className={`ds-skeleton ${styles.kicker}`} />
          <div className={`ds-skeleton ${styles.title}`} />
          <div className={`ds-skeleton ${styles.text}`} />
        </div>
        <div className={styles.grid}>
          <CourseCardSkeleton />
          <CourseCardSkeleton />
          <CourseCardSkeleton />
        </div>
      </div>
    </main>
  )
}
