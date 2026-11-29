import type { CatalogExam } from '@/lib/catalog-types'
import { CatalogPage } from '@/components/catalog-page'
import { PublicHeader } from '@/components/public-header'
import styles from './catalog-route.module.css'

export function CatalogRoute({
  exams,
  isAuthenticated,
}: {
  exams: CatalogExam[]
  isAuthenticated: boolean
}) {
  return (
    <div className={styles.page}>
      <PublicHeader isAuthenticated={isAuthenticated} />
      <main className={styles.content}>
        <CatalogPage exams={exams} />
      </main>
    </div>
  )
}
