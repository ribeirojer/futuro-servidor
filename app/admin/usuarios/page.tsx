import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, ShieldCheck, UserRound, Users } from 'lucide-react'
import { ConfirmButton } from '@/components/admin/confirm-button'
import { EmptyState } from '@/components/patterns/state-panel'
import { requireAdmin } from '@/lib/auth/admin'
import { setUserRoleAction } from '@/lib/admin/user-actions'
import adminStyles from '@/components/admin/admin.module.css'
import styles from './usuarios.module.css'

export const metadata: Metadata = {
  title: 'Usuários',
  robots: { index: false, follow: false },
}

type ProfileRow = {
  id: string
  full_name: string
  email: string
  role: 'admin' | 'student'
  created_at: string
}

const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'America/Sao_Paulo',
})

function initials(name: string, email: string) {
  const source = name.trim() || email.split('@')[0] || 'Aluno'
  return (
    source
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || 'AL'
  )
}

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; role?: string; erro?: string; salvo?: string }>
}) {
  const { supabase, user } = await requireAdmin('/admin/usuarios')
  const params = await searchParams
  const query = (params.q ?? '').trim().toLocaleLowerCase('pt-BR')
  const roleFilter = params.role === 'admin' || params.role === 'student' ? params.role : 'todos'

  const [listResult, adminResult, studentResult] = await Promise.all([
    supabase
      .from('profiles')
      .select('id, full_name, email, role, created_at')
      .order('created_at', { ascending: false })
      .limit(500)
      .returns<ProfileRow[]>(),
    supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'admin'),
    supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'student'),
  ])

  if (listResult.error || adminResult.error || studentResult.error) {
    throw new Error('Não foi possível carregar os usuários.')
  }

  const users = listResult.data ?? []
  const admins = adminResult.count ?? 0
  const students = studentResult.count ?? 0
  const totalUsers = admins + students
  const filtered = users.filter((profile) => {
    if (roleFilter !== 'todos' && profile.role !== roleFilter) return false
    if (!query) return true
    return `${profile.full_name} ${profile.email} ${profile.id}`
      .toLocaleLowerCase('pt-BR')
      .includes(query)
  })

  return (
    <>
      <header className={adminStyles.pageHead}>
        <div>
          <span className={adminStyles.eyebrow}>ACESSOS</span>
          <h1 className={adminStyles.title}>Usuários</h1>
          <p className={adminStyles.description}>
            Gerencie quem pode entrar no painel administrativo. Promover uma conta existente
            dá acesso total à operação; remover o papel devolve a conta à área do aluno.
          </p>
        </div>
      </header>

      {params.erro ? <p className={adminStyles.errorBox}>{params.erro}</p> : null}
      {params.salvo ? <p className={adminStyles.successBox}>{params.salvo}</p> : null}

      <section className={styles.stats} aria-label="Resumo de usuários">
        <article className={styles.stat}>
          <span className={styles.statIcon}>
            <Users size={15} aria-hidden="true" />
          </span>
          <strong>{totalUsers}</strong>
          <span>Contas cadastradas</span>
        </article>
        <article className={styles.stat}>
          <span className={styles.statIcon}>
            <ShieldCheck size={15} aria-hidden="true" />
          </span>
          <strong>{admins}</strong>
          <span>Administradores</span>
        </article>
        <article className={styles.stat}>
          <span className={styles.statIcon}>
            <UserRound size={15} aria-hidden="true" />
          </span>
          <strong>{students}</strong>
          <span>Alunos</span>
        </article>
      </section>

      <form method="get" className={styles.filters}>
        <label className={styles.filterField}>
          <span className="ds-label">Papel</span>
          <select name="role" defaultValue={roleFilter} className="ds-input">
            <option value="todos">Todos</option>
            <option value="admin">Administradores</option>
            <option value="student">Alunos</option>
          </select>
        </label>
        <label className={`${styles.filterField} ${styles.searchField}`}>
          <span className="ds-label">Buscar</span>
          <input
            name="q"
            defaultValue={params.q ?? ''}
            className="ds-input"
            placeholder="Nome, e-mail ou ID"
          />
        </label>
        <div className={styles.filterActions}>
          <button type="submit" className="ds-button ds-button--secondary ds-button--sm">
            Filtrar
          </button>
          {roleFilter !== 'todos' || params.q ? (
            <Link href="/admin/usuarios" className="ds-button ds-button--ghost ds-button--sm">
              Limpar
            </Link>
          ) : null}
        </div>
      </form>

      <p className={styles.resultNote}>
        {filtered.length} {filtered.length === 1 ? 'conta' : 'contas'} no filtro.{' '}
        {totalUsers > users.length
          ? `A lista mostra as ${users.length} contas mais recentes de ${totalUsers}.`
          : `A lista mostra todas as ${users.length} contas.`}
      </p>

      {users.length === 0 ? (
        <EmptyState
          icon={<Users size={20} aria-hidden="true" />}
          title="Nenhum usuário cadastrado."
          description="Quando uma conta for criada, ela aparece aqui."
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          kind="search"
          icon={<Users size={20} aria-hidden="true" />}
          title="Nenhuma conta encontrada."
          description="Tente outro termo ou remova o filtro de papel."
          action={
            <Link href="/admin/usuarios" className="ds-button ds-button--secondary ds-button--sm">
              Limpar filtros
            </Link>
          }
        />
      ) : (
        <div className={styles.list}>
          {filtered.map((profile) => {
            const isSelf = profile.id === user.id

            return (
              <article key={profile.id} className={styles.user}>
                <span className={styles.avatar}>
                  {initials(profile.full_name ?? '', profile.email ?? '')}
                </span>
                <div className={styles.identity}>
                  <strong>
                    {profile.full_name?.trim() || 'Sem nome'}
                    {isSelf ? <span className={styles.self}>Você</span> : null}
                  </strong>
                  <span>{profile.email}</span>
                  <span className={styles.meta}>
                    Conta desde {dateFormatter.format(new Date(profile.created_at))}
                  </span>
                </div>
                <div className={styles.roleArea}>
                  <span
                    className={`ds-badge ds-badge--${
                      profile.role === 'admin' ? 'accent' : 'neutral'
                    }`}
                  >
                    {profile.role === 'admin' ? 'Administrador' : 'Aluno'}
                  </span>

                  {isSelf ? (
                    <span className={styles.selfNote}>Sua conta</span>
                  ) : (
                    <form action={setUserRoleAction}>
                      <input type="hidden" name="userId" value={profile.id} />
                      {profile.role === 'admin' ? (
                        <>
                          <input type="hidden" name="role" value="student" />
                          <ConfirmButton
                            type="submit"
                            className={adminStyles.smallButton}
                            title="Remover acesso administrativo?"
                            message={`${profile.full_name || profile.email} deixará de acessar o painel e voltará a ser aluno.`}
                          >
                            Remover admin
                          </ConfirmButton>
                        </>
                      ) : (
                        <>
                          <input type="hidden" name="role" value="admin" />
                          <ConfirmButton
                            type="submit"
                            className={adminStyles.secondaryButton}
                            title="Promover a administrador?"
                            message={`${profile.full_name || profile.email} terá acesso total ao painel, incluindo alunos, pedidos, cupons, avaliações e configurações.`}
                            tone="default"
                          >
                            <ShieldCheck size={13} aria-hidden="true" /> Promover a admin
                          </ConfirmButton>
                        </>
                      )}
                    </form>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}

      <p className={styles.footerNote}>
        <ArrowRight size={13} aria-hidden="true" />
        <span>
          Você não pode alterar o próprio papel, para evitar perder o acesso ao painel. Cada
          mudança fica registrada em <Link href="/admin/auditoria">Auditoria</Link>.
        </span>
      </p>
    </>
  )
}
