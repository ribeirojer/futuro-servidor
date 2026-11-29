import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, LogOut, Mail, Settings2, ShieldCheck, UserRound } from 'lucide-react'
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
    <main className={styles.page}>
      <div className={styles.shell}>
        <Link href="/app" className={styles.back}>
          <ArrowLeft size={14} aria-hidden="true" /> Voltar para a sala de estudos
        </Link>

        <section className={styles.card}>
          <div className={styles.avatar}>{initials}</div>
          <span className={styles.eyebrow}>MINHA CONTA</span>
          <h1 className={styles.title}>{name}</h1>
          <p className={styles.email}>{email}</p>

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

          {profile?.role === 'admin' && (
            <Link href="/admin" className={styles.adminLink}>
              <Settings2 size={15} aria-hidden="true" /> Painel administrativo
            </Link>
          )}

          <form action={signOut}>
            <button type="submit" className={styles.signOut}>
              <LogOut size={15} aria-hidden="true" /> Sair da conta
            </button>
          </form>
        </section>

        <p className={styles.note}>
          Precisa alterar seus dados? Fale com a gente em{' '}
          <a href={`mailto:${brand.supportEmail}`}>{brand.supportEmail}</a>.
        </p>
      </div>
    </main>
  )
}
