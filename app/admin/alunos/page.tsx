import type { Metadata } from 'next'
import Link from 'next/link'
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  Info,
  Users,
  XCircle,
} from 'lucide-react'
import { EmptyState } from '@/components/patterns/state-panel'
import { requireAdmin } from '@/lib/auth/admin'
import { formatBRL } from '@/lib/format'
import { isEntitlementActive } from '@/lib/payments/entitlement'
import { createAdminClient } from '@/lib/supabase/admin'
import adminStyles from '@/components/admin/admin.module.css'
import styles from './alunos.module.css'

export const metadata: Metadata = {
  title: 'Alunos',
}

const shortDate = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'America/Sao_Paulo',
})

const dateTime = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'America/Sao_Paulo',
})

type ProductRelation = { title: string } | Array<{ title: string }> | null

type EntitlementRow = {
  id: string
  expires_at: string | null
  revoked_at: string | null
  granted_at: string
  products: ProductRelation
}

type OrderRow = {
  id: string
  status: string
  total_cents: number
  created_at: string
}

type StudentRow = {
  id: string
  full_name: string
  email: string
  created_at: string
  entitlements: EntitlementRow[] | null
  orders: OrderRow[] | null
}

type StudentFilter = {
  id: string
  label: string
  matches: (student: {
    hasAccess: boolean
    hasRecentAccess: boolean
  }) => boolean
}

function first<T>(value: T | T[] | null): T | null {
  if (!value) return null
  return Array.isArray(value) ? (value[0] ?? null) : value
}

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

function buildStudents(
  data: StudentRow[],
  lastSignIns: { byId: Map<string, string | null>; available: boolean }
) {
  const now = Date.now()
  const recentThreshold = now - 30 * 24 * 60 * 60 * 1000

  return data.map((student) => {
    const entitlements = student.entitlements ?? []
    const activeEntitlements = entitlements.filter((entitlement) =>
      isEntitlementActive(entitlement)
    )
    const paidOrders = (student.orders ?? []).filter((order) => order.status === 'paid')
    const totalPaid = paidOrders.reduce((total, order) => total + order.total_cents, 0)
    const lastSignIn = lastSignIns.byId.get(student.id) ?? null
    const lastSignInTime = lastSignIn ? new Date(lastSignIn).getTime() : null
    const hasRecentAccess =
      lastSignIns.available && lastSignInTime !== null && lastSignInTime >= recentThreshold

    return {
      ...student,
      entitlements,
      activeEntitlements,
      paidOrders,
      totalPaid,
      lastSignIn,
      hasRecentAccess,
      hasAccess: activeEntitlements.length > 0,
    }
  })
}

export default async function AdminStudentsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>
}) {
  const { supabase } = await requireAdmin('/admin/alunos')
  const params = await searchParams
  const query = (params.q ?? '').trim()
  const normalizedQuery = query.toLocaleLowerCase('pt-BR')

  const [{ data, error }, lastSignIns] = await Promise.all([
    supabase
      .from('profiles')
      .select(
        `
          id,
          full_name,
          email,
          created_at,
          entitlements ( id, expires_at, revoked_at, granted_at, products ( title ) ),
          orders ( id, status, total_cents, created_at )
        `
      )
      .eq('role', 'student')
      .order('created_at', { ascending: false })
      .limit(300)
      .returns<StudentRow[]>(),
    loadLastSignIns(),
  ])

  if (error) {
    throw new Error('Não foi possível carregar os alunos.')
  }

  const lastAccessAvailable = lastSignIns.available
  const students = buildStudents(data ?? [], lastSignIns)

  const filters: StudentFilter[] = [
    { id: 'todos', label: 'Todos', matches: () => true },
    { id: 'com-acesso', label: 'Com acesso', matches: (student) => student.hasAccess },
    { id: 'sem-acesso', label: 'Sem acesso', matches: (student) => !student.hasAccess },
    ...(lastAccessAvailable
      ? [
          {
            id: 'sem-login',
            label: 'Sem login recente',
            matches: (student: { hasRecentAccess: boolean }) => !student.hasRecentAccess,
          },
        ]
      : []),
  ]

  const activeFilter = filters.find((filter) => filter.id === params.status) ?? filters[0]
  const visibleStudents = students.filter((student) => {
    if (!activeFilter.matches(student)) return false
    if (!normalizedQuery) return true

    const searchText = [
      student.id,
      student.full_name ?? '',
      student.email ?? '',
      ...student.entitlements.map(
        (entitlement) => first(entitlement.products)?.title ?? ''
      ),
    ]
      .join(' ')
      .toLocaleLowerCase('pt-BR')

    return searchText.includes(normalizedQuery)
  })

  const withAccess = students.filter((student) => student.hasAccess).length
  const withoutAccess = students.length - withAccess
  const recentAccess = students.filter((student) => student.hasRecentAccess).length
  const hasFilters = activeFilter.id !== 'todos' || Boolean(query)

  return (
    <>
      <header className={adminStyles.pageHead}>
        <div>
          <span className={adminStyles.eyebrow}>OPERAÇÃO</span>
          <h1 className={adminStyles.title}>Alunos</h1>
          <p className={adminStyles.description}>
            Acompanhe cadastros, último acesso, pacotes ativos e situação de compra. Visão
            somente leitura; acessos são liberados pelo fluxo de pagamento.
          </p>
        </div>
      </header>

      <section className={adminStyles.statsGrid} aria-label="Resumo dos alunos">
        <article className={adminStyles.statCard}>
          <span className={adminStyles.statIcon}>
            <Users size={15} aria-hidden="true" />
          </span>
          <strong className={adminStyles.statValue}>{students.length}</strong>
          <span className={adminStyles.statLabel}>Alunos</span>
          <span className={adminStyles.statHint}>Base dos últimos 300 cadastros</span>
        </article>

        <article className={adminStyles.statCard}>
          <span className={adminStyles.statIcon}>
            <CheckCircle2 size={15} aria-hidden="true" />
          </span>
          <strong className={adminStyles.statValue}>{withAccess}</strong>
          <span className={adminStyles.statLabel}>Com acesso ativo</span>
          <span className={adminStyles.statHint}>Pelo menos um pacote vigente</span>
        </article>

        <article className={adminStyles.statCard}>
          <span className={adminStyles.statIcon}>
            <XCircle size={15} aria-hidden="true" />
          </span>
          <strong className={adminStyles.statValue}>{withoutAccess}</strong>
          <span className={adminStyles.statLabel}>Sem acesso ativo</span>
          <span className={adminStyles.statHint}>Sem pacote vigente</span>
        </article>

        <article className={adminStyles.statCard}>
          <span className={adminStyles.statIcon}>
            <Clock3 size={15} aria-hidden="true" />
          </span>
          <strong className={adminStyles.statValue}>
            {lastAccessAvailable ? recentAccess : '—'}
          </strong>
          <span className={adminStyles.statLabel}>Últimos 30 dias</span>
          <span className={adminStyles.statHint}>
            {lastAccessAvailable
              ? 'Último login registrado'
              : 'Último acesso indisponível'}
          </span>
        </article>
      </section>

      <form method="get" className={styles.filters}>
        <label className={styles.filterField}>
          <span className="ds-label">Situação</span>
          <select name="status" defaultValue={activeFilter.id} className="ds-input">
            {filters.map((filter) => (
              <option key={filter.id} value={filter.id}>
                {filter.label}
              </option>
            ))}
          </select>
        </label>

        <label className={`${styles.filterField} ${styles.searchField}`}>
          <span className="ds-label">Buscar</span>
          <input
            name="q"
            defaultValue={query}
            className="ds-input"
            placeholder="Nome, e-mail, ID ou preparatório"
          />
        </label>

        <div className={styles.filterActions}>
          <button type="submit" className="ds-button ds-button--secondary ds-button--sm">
            Filtrar
          </button>
          {hasFilters ? (
            <Link href="/admin/alunos" className="ds-button ds-button--ghost ds-button--sm">
              Limpar
            </Link>
          ) : null}
        </div>
      </form>

      <p className={styles.resultNote}>
        {visibleStudents.length} {visibleStudents.length === 1 ? 'aluno' : 'alunos'} no
        filtro. A lista considera os {students.length} cadastros mais recentes.
      </p>

      {students.length === 0 ? (
        <div className={styles.empty}>
          <EmptyState
            icon={<Users size={20} aria-hidden="true" />}
            title="Nenhum aluno cadastrado ainda."
            description="Quando uma conta for criada, o aluno aparece aqui com acesso, último login e pacotes."
          />
        </div>
      ) : visibleStudents.length === 0 ? (
        <EmptyState
          kind="search"
          icon={<Users size={20} aria-hidden="true" />}
          title="Nenhum aluno encontrado."
          description="Tente outro termo ou remova o filtro de situação."
          action={
            <Link href="/admin/alunos" className="ds-button ds-button--secondary ds-button--sm">
              Limpar filtros
            </Link>
          }
        />
      ) : (
        <div className={styles.list}>
          {visibleStudents.map((student) => (
            <article key={student.id} className={styles.student}>
              <div className={styles.studentTop}>
                <span className={styles.avatar}>
                  {initials(student.full_name ?? '', student.email ?? '')}
                </span>
                <div className={styles.identity}>
                  <strong>{student.full_name?.trim() || 'Aluno sem nome'}</strong>
                  <span>{student.email || 'E-mail não encontrado'}</span>
                </div>
                <span
                  className={`ds-badge ds-badge--${student.hasAccess ? 'success' : 'neutral'}`}
                >
                  {student.hasAccess ? 'Com acesso' : 'Sem acesso'}
                </span>
              </div>

              <dl className={styles.meta}>
                <div>
                  <dt>Cadastro</dt>
                  <dd>
                    <time dateTime={student.created_at}>
                      {shortDate.format(new Date(student.created_at))}
                    </time>
                  </dd>
                </div>
                <div>
                  <dt>Último acesso</dt>
                  <dd>
                    {!lastAccessAvailable
                      ? 'Indisponível'
                      : student.lastSignIn
                        ? dateTime.format(new Date(student.lastSignIn))
                        : 'Nunca acessou'}
                  </dd>
                </div>
                <div>
                  <dt>Pacotes ativos</dt>
                  <dd>{student.activeEntitlements.length}</dd>
                </div>
                <div>
                  <dt>Total pago</dt>
                  <dd>{formatBRL(student.totalPaid)}</dd>
                </div>
              </dl>

              <div className={styles.packages}>
                <span className={styles.packagesTitle}>Pacotes ativos</span>
                {student.activeEntitlements.length === 0 ? (
                  <p>Nenhum pacote vigente.</p>
                ) : (
                  <ul>
                    {student.activeEntitlements.map((entitlement) => {
                      const product = first(entitlement.products)
                      return (
                        <li key={entitlement.id}>
                          <span>{product?.title || 'Preparatório'}</span>
                          <span>
                            {entitlement.expires_at
                              ? `Até ${shortDate.format(new Date(entitlement.expires_at))}`
                              : 'Sem data final'}
                          </span>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </div>

              <div className={styles.actions}>
                <Link
                  href={`/admin/pedidos?q=${encodeURIComponent(student.email ?? '')}`}
                  className="ds-button ds-button--secondary ds-button--sm"
                >
                  Ver pedidos <ArrowRight size={13} aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}

      <p className={styles.footerNote}>
        <Info size={13} aria-hidden="true" />
        O último acesso vem do Supabase Auth. A lista considera os 300 cadastros mais
        recentes e não altera papéis, acessos ou dados do aluno.
      </p>
    </>
  )
}

async function loadLastSignIns() {
  const map = new Map<string, string | null>()

  try {
    const admin = createAdminClient()
    const { data, error } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 })
    if (error) throw error

    for (const user of data.users) {
      map.set(user.id, user.last_sign_in_at ?? null)
    }

    return { byId: map, available: true }
  } catch (error) {
    console.error('Falha ao carregar último acesso dos alunos:', error)
    return { byId: map, available: false }
  }
}
