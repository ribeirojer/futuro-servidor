import type { Metadata } from 'next'
import Link from 'next/link'
import { ScrollText, Trash2, UserCog, Wrench } from 'lucide-react'
import { EmptyState } from '@/components/patterns/state-panel'
import { requireAdmin } from '@/lib/auth/admin'
import type { Json } from '@/lib/database.types'
import adminStyles from '@/components/admin/admin.module.css'
import styles from './auditoria.module.css'

export const metadata: Metadata = {
  title: 'Auditoria',
  robots: { index: false, follow: false },
}

type ActorRow = {
  full_name: string
  email: string
}

type AuditRow = {
  id: string
  actor_id: string | null
  action: string
  entity_type: string
  entity_id: string | null
  metadata: Json
  created_at: string
  profiles: ActorRow | ActorRow[] | null
}

const entityLabels: Record<string, string> = {
  products: 'Produto',
  exams: 'Concurso',
  courses: 'Curso',
  modules: 'Módulo',
  lessons: 'Aula',
  lesson_materials: 'Material',
  coupons: 'Cupom',
  product_reviews: 'Avaliação',
  support_requests: 'Solicitação',
  profiles: 'Usuário',
}

const actionLabels: Record<string, string> = {
  insert: 'Criou',
  update: 'Atualizou',
  delete: 'Excluiu',
  role_changed: 'Alterou papel',
}

const dateTime = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'America/Sao_Paulo',
})

function first<T>(value: T | T[] | null): T | null {
  if (!value) return null
  return Array.isArray(value) ? (value[0] ?? null) : value
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  return value as Record<string, unknown>
}

function targetLabel(row: AuditRow) {
  const metadata = asRecord(row.metadata)
  const next = asRecord(metadata?.new) ?? metadata
  const previous = asRecord(metadata?.old)
  const candidates = [
    next?.title,
    next?.subject,
    next?.code,
    next?.full_name,
    next?.name,
    previous?.title,
    previous?.subject,
    previous?.code,
    previous?.full_name,
  ]

  const label = candidates.find((value) => typeof value === 'string' && value.trim())
  return typeof label === 'string' ? label : row.entity_id?.slice(0, 8) || '—'
}

function entityLabel(type: string) {
  return entityLabels[type] ?? type
}

function actionPhrase(row: AuditRow) {
  if (row.action === 'role_changed') return 'Alterou o papel de acesso'

  const entity = entityLabel(row.entity_type).toLowerCase()
  if (row.action === 'insert') return `Criou ${entity}`
  if (row.action === 'update') return `Atualizou ${entity}`
  if (row.action === 'delete') return `Excluiu ${entity}`
  return `${actionLabels[row.action] ?? row.action} ${entity}`
}

export default async function AdminAuditPage({
  searchParams,
}: {
  searchParams: Promise<{ entidade?: string; acao?: string; q?: string }>
}) {
  const { supabase } = await requireAdmin('/admin/auditoria')
  const params = await searchParams
  const query = (params.q ?? '').trim().toLocaleLowerCase('pt-BR')
  const requestedEntity = Object.hasOwn(entityLabels, params.entidade ?? '')
    ? params.entidade
    : 'todos'
  const requestedAction = Object.hasOwn(actionLabels, params.acao ?? '')
    ? params.acao
    : 'todos'

  const { data, error } = await supabase
    .from('admin_audit_log')
    .select(
      'id, actor_id, action, entity_type, entity_id, metadata, created_at, profiles ( full_name, email )'
    )
    .order('created_at', { ascending: false })
    .limit(300)
    .returns<AuditRow[]>()

  if (error) {
    throw new Error('Não foi possível carregar a auditoria.')
  }

  const logs = data ?? []
  const filtered = logs.filter((row) => {
    if (requestedEntity !== 'todos' && row.entity_type !== requestedEntity) return false
    if (requestedAction !== 'todos' && row.action !== requestedAction) return false
    if (!query) return true

    const actor = first(row.profiles)
    return [
      actor?.full_name ?? '',
      actor?.email ?? '',
      row.entity_type,
      entityLabel(row.entity_type),
      row.action,
      actionLabels[row.action] ?? '',
      row.entity_id ?? '',
      targetLabel(row),
    ]
      .join(' ')
      .toLocaleLowerCase('pt-BR')
      .includes(query)
  })

  const updates = logs.filter((row) => row.action === 'update').length
  const deletes = logs.filter((row) => row.action === 'delete').length
  const roleChanges = logs.filter((row) => row.action === 'role_changed').length

  return (
    <>
      <header className={adminStyles.pageHead}>
        <div>
          <span className={adminStyles.eyebrow}>CONTROLE</span>
          <h1 className={adminStyles.title}>Auditoria</h1>
          <p className={adminStyles.description}>
            Histórico de alterações feitas por administradores em conteúdo, catálogo,
            cupons, moderação, suporte e permissões. A leitura é restrita ao admin.
          </p>
        </div>
      </header>

      <section className={adminStyles.statsGrid} aria-label="Resumo da auditoria">
        <article className={adminStyles.statCard}>
          <span className={adminStyles.statIcon}>
            <ScrollText size={15} aria-hidden="true" />
          </span>
          <strong className={adminStyles.statValue}>{logs.length}</strong>
          <span className={adminStyles.statLabel}>Eventos recentes</span>
          <span className={adminStyles.statHint}>Base dos últimos 300 registros</span>
        </article>
        <article className={adminStyles.statCard}>
          <span className={adminStyles.statIcon}>
            <Wrench size={15} aria-hidden="true" />
          </span>
          <strong className={adminStyles.statValue}>{updates}</strong>
          <span className={adminStyles.statLabel}>Atualizações</span>
          <span className={adminStyles.statHint}>Alterações em registros existentes</span>
        </article>
        <article className={adminStyles.statCard}>
          <span className={adminStyles.statIcon}>
            <Trash2 size={15} aria-hidden="true" />
          </span>
          <strong className={adminStyles.statValue}>{deletes}</strong>
          <span className={adminStyles.statLabel}>Exclusões</span>
          <span className={adminStyles.statHint}>Registros removidos</span>
        </article>
        <article className={adminStyles.statCard}>
          <span className={adminStyles.statIcon}>
            <UserCog size={15} aria-hidden="true" />
          </span>
          <strong className={adminStyles.statValue}>{roleChanges}</strong>
          <span className={adminStyles.statLabel}>Mudanças de papel</span>
          <span className={adminStyles.statHint}>Promoções e revogações de admin</span>
        </article>
      </section>

      <form method="get" className={styles.filters}>
        <label className={styles.filterField}>
          <span className="ds-label">Entidade</span>
          <select name="entidade" defaultValue={requestedEntity} className="ds-input">
            <option value="todos">Todas</option>
            {Object.entries(entityLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.filterField}>
          <span className="ds-label">Ação</span>
          <select name="acao" defaultValue={requestedAction} className="ds-input">
            <option value="todos">Todas</option>
            {Object.entries(actionLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className={`${styles.filterField} ${styles.searchField}`}>
          <span className="ds-label">Buscar</span>
          <input
            name="q"
            defaultValue={params.q ?? ''}
            className="ds-input"
            placeholder="Admin, alvo ou ID"
          />
        </label>
        <div className={styles.filterActions}>
          <button type="submit" className="ds-button ds-button--secondary ds-button--sm">
            Filtrar
          </button>
          {requestedEntity !== 'todos' || requestedAction !== 'todos' || params.q ? (
            <Link href="/admin/auditoria" className="ds-button ds-button--ghost ds-button--sm">
              Limpar
            </Link>
          ) : null}
        </div>
      </form>

      <p className={styles.resultNote}>
        {filtered.length} {filtered.length === 1 ? 'evento' : 'eventos'} no filtro. A busca
        considera os {logs.length} registros mais recentes.
      </p>

      {logs.length === 0 ? (
        <EmptyState
          icon={<ScrollText size={20} aria-hidden="true" />}
          title="Nenhuma ação registrada ainda."
          description="Alterações administrativas aparecem aqui com autor, entidade e data."
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          kind="search"
          icon={<ScrollText size={20} aria-hidden="true" />}
          title="Nenhum evento encontrado."
          description="Tente outro termo ou remova um dos filtros."
          action={
            <Link href="/admin/auditoria" className="ds-button ds-button--secondary ds-button--sm">
              Limpar filtros
            </Link>
          }
        />
      ) : (
        <div className={styles.list}>
          {filtered.map((row) => {
            const actor = first(row.profiles)
            const metadata = asRecord(row.metadata)

            return (
              <article key={row.id} className={styles.event}>
                <div className={styles.eventHead}>
                  <div>
                    <span className={styles.action}>{actionPhrase(row)}</span>
                    <h2>{targetLabel(row)}</h2>
                    <span className={styles.meta}>
                      {actor?.full_name?.trim() || 'Sistema'} ·{' '}
                      {actor?.email || 'sem autor'} ·{' '}
                      {dateTime.format(new Date(row.created_at))}
                    </span>
                  </div>
                  <span className={styles.entityBadge}>{entityLabel(row.entity_type)}</span>
                </div>

                <details className={styles.details}>
                  <summary>Ver metadados</summary>
                  <pre>{JSON.stringify(metadata ?? {}, null, 2)}</pre>
                </details>
              </article>
            )
          })}
        </div>
      )}

      <p className={styles.footerNote}>
        O log é gerado automaticamente por triggers no banco após alterações feitas por
        administradores. Segredos e variáveis de ambiente não são registrados.
      </p>
    </>
  )
}
