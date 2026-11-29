import type { Metadata } from 'next'
import Link from 'next/link'
import { LogOut, Mail, Settings2, ShieldCheck, UserRound } from 'lucide-react'
import { PageHeader } from '@/components/patterns/page-header'
import { StudentShell } from '@/components/student/student-shell'
import { signOut } from '@/lib/auth/actions'
import { requireUser } from '@/lib/auth/session'
import { brand } from '@/lib/brand'
import { createClient } from '@/lib/supabase/server'
import styles from './perfil.module.css'

export const metadata: Metadata = {
  title: 'Meu perfil',
}

export default async function ProfilePage() {
  const user = await requireUser('/app/perfil')
  const supabase = await createClient()

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, email, role')
    .eq('id', user.id)
    .maybeSingle()

  const name = profile?.full_name?.trim() || user.email?.split('@')[0] || 'Aluno'
  const email = profile?.email || user.email || ''
  const initials =
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part[0])
      .join('')
      .toUpperCase() || 'FS'

  return (
    <StudentShell
      user={{ name, email }}
      active="perfil"
      section="Meu perfil"
      backHref="/app"
      backLabel="Voltar para a sala de estudos"
    >
      <PageHeader
        kicker="Minha conta"
        title={name}
        description={email}
        meta={<span className="ds-badge ds-badge--success">Conta ativa</span>}
      />

      <section className={styles.card} aria-labelledby="dados-title">
        <div className={styles.cardHead}>
          <span className={styles.avatar}>{initials}</span>
          <div>
            <h2 id="dados-title" className={styles.cardTitle}>
              Dados da conta
            </h2>
            <p className={styles.cardText}>
              Informações usadas no seu acesso e no suporte.
            </p>
          </div>
        </div>

        <div className={styles.rows}>
          <div className={styles.row}>
            <span>
              <UserRound size={14} aria-hidden="true" /> Nome
            </span>
            <strong>{name}</strong>
          </div>
          <div className={styles.row}>
            <span>
              <Mail size={14} aria-hidden="true" /> E-mail
            </span>
            <strong>{email}</strong>
          </div>
          <div className={styles.row}>
            <span>
              <ShieldCheck size={14} aria-hidden="true" /> Conta
            </span>
            <strong>Ativa</strong>
          </div>
        </div>

        <div className={styles.actions}>
          <Link href="/app/seguranca" className="ds-button ds-button--secondary">
            <ShieldCheck size={15} aria-hidden="true" /> Segurança e privacidade
          </Link>
          {profile?.role === 'admin' ? (
            <Link href="/admin" className="ds-button ds-button--secondary">
              <Settings2 size={15} aria-hidden="true" /> Painel administrativo
            </Link>
          ) : null}
          <form action={signOut}>
            <button type="submit" className="ds-button ds-button--ghost">
              <LogOut size={15} aria-hidden="true" /> Sair da conta
            </button>
          </form>
        </div>
      </section>

      <p className={styles.note}>
        Precisa alterar seus dados? Fale com a gente em{' '}
        <a href={`mailto:${brand.supportEmail}`}>{brand.supportEmail}</a>.
      </p>
    </StudentShell>
  )
}
