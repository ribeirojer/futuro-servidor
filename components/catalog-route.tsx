import type { CatalogExam } from '@/lib/catalog-types'
import { CatalogPage } from '@/components/catalog-page'
import styles from './catalog-route.module.css'

export function CatalogRoute({ exams }: { exams: CatalogExam[] }) {
  return (
    <div className={styles.page}>
      <main className={styles.content}>
        <CatalogPage exams={exams} />
      </main>
    </div>
  )
}
