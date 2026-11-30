import { StudentShell } from '@/components/student/student-shell'
import { requireUser } from '@/lib/auth/session'
import styles from './suporte.module.css'

export default async function Loading() {
  const user = await requireUser('/app/suporte')
  const name = user.email?.split('@')[0] || 'Aluno'
  const email = user.email || ''

  return (
    <StudentShell
      user={{ name, email }}
      active="suporte"
      section="Suporte"
      backHref="/app"
      backLabel="Voltar para a sala de estudos"
    >
      <div className={styles.loading} role="status" aria-busy="true">
        <span className="ds-sr-only">Carregando suporte…</span>
        <div className={`ds-skeleton ${styles.loadingTitle}`} />
        <div className={`ds-skeleton ${styles.loadingLead}`} />
        <div className={`ds-skeleton ${styles.loadingForm}`} aria-hidden="true" />
        <div className={`ds-skeleton ${styles.loadingRequest}`} aria-hidden="true" />
        <div className={`ds-skeleton ${styles.loadingRequest}`} aria-hidden="true" />
      </div>
    </StudentShell>
  )
}
