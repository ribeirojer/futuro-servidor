import { StudentShell } from '@/components/student/student-shell'
import { requireUser } from '@/lib/auth/session'
import styles from './materiais.module.css'

export default async function Loading() {
  const user = await requireUser('/app/materiais')
  const name = user.email?.split('@')[0] || 'Aluno'
  const email = user.email || ''

  return (
    <StudentShell
      user={{ name, email }}
      active="materiais"
      section="Materiais"
      backHref="/app"
      backLabel="Voltar para a sala de estudos"
    >
      <div className={styles.loading} role="status" aria-busy="true">
        <span className="ds-sr-only">Carregando materiais…</span>
        <div className={`ds-skeleton ${styles.loadingTitle}`} />
        <div className={`ds-skeleton ${styles.loadingLead}`} />
        <div className={`ds-skeleton ${styles.loadingGroup}`} aria-hidden="true" />
        <div className={`ds-skeleton ${styles.loadingGroup}`} aria-hidden="true" />
      </div>
    </StudentShell>
  )
}
