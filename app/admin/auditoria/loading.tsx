import styles from './auditoria.module.css'

export default function Loading() {
  return (
    <div className={styles.loading} role="status" aria-busy="true">
      <span className="ds-sr-only">Carregando auditoria…</span>
      <div className={`ds-skeleton ${styles.loadingTitle}`} />
      <div className={`ds-skeleton ${styles.loadingLead}`} />
      <div className={styles.loadingStats} aria-hidden="true">
        <div className={`ds-skeleton ${styles.loadingStat}`} />
        <div className={`ds-skeleton ${styles.loadingStat}`} />
        <div className={`ds-skeleton ${styles.loadingStat}`} />
        <div className={`ds-skeleton ${styles.loadingStat}`} />
      </div>
      <div className={`ds-skeleton ${styles.loadingFilters}`} aria-hidden="true" />
      <div className={`ds-skeleton ${styles.loadingCard}`} aria-hidden="true" />
      <div className={`ds-skeleton ${styles.loadingCard}`} aria-hidden="true" />
      <div className={`ds-skeleton ${styles.loadingCard}`} aria-hidden="true" />
    </div>
  )
}
