import { StudentShell } from '@/components/student/student-shell'
import { requireUser } from '@/lib/auth/session'
import styles from './seguranca.module.css'

export default async function Loading() {
  const user = await requireUser('/app/seguranca')
  const name = user.email?.split('@')[0] || 'Aluno'
  const email = user.email || ''

  return (
    <StudentShell
      user={{ name, email }}
      active="seguranca"
      section="Segurança"
      backHref="/app/perfil"
      backLabel="Voltar para o perfil"
    >
      <div className={styles.loading} role="status" aria-busy="true">
        <span className="ds-sr-only">Carregando segurança e privacidade…</span>
        <div className={`ds-skeleton ${styles.loadingTitle}`} />
        <div className={`ds-skeleton ${styles.loadingLead}`} />
        <div className={styles.loadingGrid} aria-hidden="true">
          <div className={`ds-skeleton ${styles.loadingCard}`} />
          <div className={`ds-skeleton ${styles.loadingCard}`} />
          <div className={`ds-skeleton ${styles.loadingCard}`} />
          <div className={`ds-skeleton ${styles.loadingCard}`} />
        </div>
        <div className={`ds-skeleton ${styles.loadingPrivacy}`} aria-hidden="true" />
      </div>
    </StudentShell>
  )
}
