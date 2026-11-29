import styles from './relatorios.module.css'

export default function Loading() {
  return (
    <div className={styles.loading} role="status" aria-busy="true">
      <span className="ds-sr-only">Carregando relatórios…</span>
      <div className={`ds-skeleton ${styles.loadingTitle}`} />
      <div className={`ds-skeleton ${styles.loadingLead}`} />
      <div className={`ds-skeleton ${styles.loadingPeriods}`} />
      <div className={styles.loadingStats} aria-hidden="true">
        <div className={`ds-skeleton ${styles.loadingStat}`} />
        <div className={`ds-skeleton ${styles.loadingStat}`} />
        <div className={`ds-skeleton ${styles.loadingStat}`} />
        <div className={`ds-skeleton ${styles.loadingStat}`} />
      </div>
      <div className={styles.loadingStats} aria-hidden="true">
        <div className={`ds-skeleton ${styles.loadingStat}`} />
        <div className={`ds-skeleton ${styles.loadingStat}`} />
        <div className={`ds-skeleton ${styles.loadingStat}`} />
        <div className={`ds-skeleton ${styles.loadingStat}`} />
      </div>
      <div className={styles.loadingPanels} aria-hidden="true">
        <div className={`ds-skeleton ${styles.loadingPanel}`} />
        <div className={`ds-skeleton ${styles.loadingPanel}`} />
      </div>
    </div>
  )
}
