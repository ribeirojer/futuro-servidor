import styles from './configuracoes.module.css'

export default function Loading() {
  return (
    <div className={styles.loading} role="status" aria-busy="true">
      <span className="ds-sr-only">Carregando configurações…</span>
      <div className={`ds-skeleton ${styles.loadingTitle}`} />
      <div className={`ds-skeleton ${styles.loadingLead}`} />
      <div className={styles.loadingStats} aria-hidden="true">
        <div className={`ds-skeleton ${styles.loadingStat}`} />
        <div className={`ds-skeleton ${styles.loadingStat}`} />
        <div className={`ds-skeleton ${styles.loadingStat}`} />
        <div className={`ds-skeleton ${styles.loadingStat}`} />
      </div>
      <div className={styles.grid} aria-hidden="true">
        <div className={`ds-skeleton ${styles.loadingCard}`} />
        <div className={`ds-skeleton ${styles.loadingCard}`} />
        <div className={`ds-skeleton ${styles.loadingCard}`} />
        <div className={`ds-skeleton ${styles.loadingCard}`} />
      </div>
    </div>
  )
}
