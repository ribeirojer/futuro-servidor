import { StudentShell } from '@/components/student/student-shell'
import { requireUser } from '@/lib/auth/session'
import styles from './pedidos.module.css'

export default async function Loading() {
  const user = await requireUser('/app/pedidos')
  const name = user.email?.split('@')[0] || 'Aluno'
  const email = user.email || ''

  return (
    <StudentShell
      user={{ name, email }}
      active="pedidos"
      section="Pedidos"
      backHref="/app"
      backLabel="Voltar para a sala de estudos"
    >
      <div className={styles.loading} role="status" aria-busy="true">
        <span className="ds-sr-only">Carregando pedidos…</span>
        <div className={`ds-skeleton ${styles.loadingTitle}`} />
        <div className={`ds-skeleton ${styles.loadingLead}`} />
        <div className={styles.loadingStats} aria-hidden="true">
          <div className={`ds-skeleton ${styles.loadingStat}`} />
          <div className={`ds-skeleton ${styles.loadingStat}`} />
          <div className={`ds-skeleton ${styles.loadingStat}`} />
        </div>
        <div className={`ds-skeleton ${styles.loadingCard}`} aria-hidden="true" />
        <div className={`ds-skeleton ${styles.loadingCard}`} aria-hidden="true" />
      </div>
    </StudentShell>
  )
}
