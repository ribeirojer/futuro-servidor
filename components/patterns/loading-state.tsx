import styles from './loading-state.module.css'

export function CourseCardSkeleton() {
  return (
    <div className={styles.card} role="status" aria-live="polite">
      <span className="ds-sr-only">Carregando preparatórios…</span>
      <div className={styles.top} aria-hidden="true">
        <div className={`ds-skeleton ${styles.badge}`} />
        <div className={`ds-skeleton ${styles.board}`} />
      </div>
      <div className={styles.body} aria-hidden="true">
        <div className={`ds-skeleton ${styles.category}`} />
        <div className={`ds-skeleton ${styles.title}`} />
        <div className={`ds-skeleton ${styles.line}`} />
        <div className={`ds-skeleton ${styles.lineShort}`} />
      </div>
      <div className={styles.footer} aria-hidden="true">
        <div className={`ds-skeleton ${styles.price}`} />
        <div className={`ds-skeleton ${styles.button}`} />
      </div>
    </div>
  )
}
