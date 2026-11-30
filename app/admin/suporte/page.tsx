import type { Metadata } from 'next'
import Link from 'next/link'
import {
  CheckCircle2,
  Clock3,
  Inbox,
  LifeBuoy,
} from 'lucide-react'
import { EmptyState } from '@/components/patterns/state-panel'
import { requireAdmin } from '@/lib/auth/admin'
import {
  supportCategoryLabel,
  supportStatusLabel,
  supportStatusTone,
  supportStatuses,
} from '@/lib/support/categories'
import { updateSupportRequestStatusAction } from '@/lib/support/admin-actions'
import adminStyles from '@/components/admin/admin.module.css'
import styles from './suporte-admin.module.css'

export const metadata: Metadata = {
  title: 'Suporte',
  robots: { index: false, follow: false },
}

type ProfileRow = {
  full_name: string
  email: string
}

type SupportRequestRow = {
  id: string
  category: string
  subject: string
  message: string
  status: string
  created_at: string
  updated_at: string
  resolved_at: string | null
  profiles: ProfileRow | ProfileRow[] | null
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

export default async function AdminSupportPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; erro?: string; salvo?: string }>
}) {
  const { supabase } = await requireAdmin('/admin/suporte')
  const params = await searchParams
  const query = (params.q ?? '').trim().toLocaleLowerCase('pt-BR')
  const requestedStatus = supportStatuses.some((item) => item.id === params.status)
    ? params.status
    : 'todos'

  const { data, error } = await supabase
    .from('support_requests')
    .select(
      'id, category, subject, message, status, created_at, updated_at, resolved_at, profiles ( full_name, email )'
    )
    .order('created_at', { ascending: false })
    .limit(300)
    .returns<SupportRequestRow[]>()

  if (error) {
    throw new Error('Não foi possível carregar as solicitações de suporte.')
  }

  const requests = data ?? []
  const filtered = requests.filter((request) => {
    if (requestedStatus !== 'todos' && request.status !== requestedStatus) return false
    if (!query) return true
    const profile = first(request.profiles)
    return [
      request.id,
      request.subject,
      request.message,
      request.category,
      profile?.full_name ?? '',
      profile?.email ?? '',
    ]
      .join(' ')
      .toLocaleLowerCase('pt-BR')
      .includes(query)
  })

  const open = requests.filter((request) => request.status === 'open').length
  const inProgress = requests.filter((request) => request.status === 'in_progress').length
  const closed = requests.filter((request) =>
    ['resolved', 'closed'].includes(request.status)
  ).length

  return (
    <>
      <header className={adminStyles.pageHead}>
        <div>
          <span className={adminStyles.eyebrow}>ATENDIMENTO</span>
          <h1 className={adminStyles.title}>Suporte</h1>
          <p className={adminStyles.description}>
            Solicitações abertas pelos alunos. Responda pelo e-mail da conta e atualize o
            status para o aluno acompanhar na área dele.
          </p>
        </div>
      </header>

      {params.erro ? <p className={adminStyles.errorBox}>{params.erro}</p> : null}
      {params.salvo ? <p className={adminStyles.successBox}>{params.salvo}</p> : null}

      <section className={adminStyles.statsGrid} aria-label="Resumo do suporte">
        <article className={adminStyles.statCard}>
          <span className={adminStyles.statIcon}>
            <LifeBuoy size={15} aria-hidden="true" />
          </span>
          <strong className={adminStyles.statValue}>{requests.length}</strong>
          <span className={adminStyles.statLabel}>Solicitações recentes</span>
          <span className={adminStyles.statHint}>Base das últimas 300 solicitações</span>
        </article>
        <article className={adminStyles.statCard}>
          <span className={adminStyles.statIcon}>
            <Inbox size={15} aria-hidden="true" />
          </span>
          <strong className={adminStyles.statValue}>{open}</strong>
          <span className={adminStyles.statLabel}>Abertas</span>
          <span className={adminStyles.statHint}>Aguardando primeiro contato</span>
        </article>
        <article className={adminStyles.statCard}>
          <span className={adminStyles.statIcon}>
            <Clock3 size={15} aria-hidden="true" />
          </span>
          <strong className={adminStyles.statValue}>{inProgress}</strong>
          <span className={adminStyles.statLabel}>Em andamento</span>
          <span className={adminStyles.statHint}>Em atendimento pela equipe</span>
        </article>
        <article className={adminStyles.statCard}>
          <span className={adminStyles.statIcon}>
            <CheckCircle2 size={15} aria-hidden="true" />
          </span>
          <strong className={adminStyles.statValue}>{closed}</strong>
          <span className={adminStyles.statLabel}>Encerradas</span>
          <span className={adminStyles.statHint}>Resolvidas ou fechadas</span>
        </article>
      </section>

      <form method="get" className={styles.filters}>
        <label className={styles.filterField}>
          <span className="ds-label">Status</span>
          <select name="status" defaultValue={requestedStatus} className="ds-input">
            <option value="todos">Todos</option>
            {supportStatuses.map((status) => (
              <option key={status.id} value={status.id}>
                {status.label}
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
            placeholder="Nome, e-mail, assunto ou ID"
          />
        </label>

        <div className={styles.filterActions}>
          <button type="submit" className="ds-button ds-button--secondary ds-button--sm">
            Filtrar
          </button>
          {requestedStatus !== 'todos' || params.q ? (
            <Link href="/admin/suporte" className="ds-button ds-button--ghost ds-button--sm">
              Limpar
            </Link>
          ) : null}
        </div>
      </form>

      <p className={styles.resultNote}>
        {filtered.length} {filtered.length === 1 ? 'solicitação' : 'solicitações'} no
        filtro. A busca considera{' '}
        {requests.length === 1
          ? 'a solicitação mais recente'
          : `as ${requests.length} solicitações mais recentes`}
        .
      </p>

      {requests.length === 0 ? (
        <EmptyState
          icon={<LifeBuoy size={20} aria-hidden="true" />}
          title="Nenhuma solicitação recebida."
          description="Quando um aluno abrir um pedido em /app/suporte, ele aparece aqui."
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          kind="search"
          icon={<LifeBuoy size={20} aria-hidden="true" />}
          title="Nenhuma solicitação encontrada."
          description="Tente outro termo ou remova o filtro de status."
          action={
            <Link href="/admin/suporte" className="ds-button ds-button--secondary ds-button--sm">
              Limpar filtros
            </Link>
          }
        />
      ) : (
        <div className={styles.list}>
          {filtered.map((request) => {
            const profile = first(request.profiles)
            const currentStatus = supportStatuses.find((item) => item.id === request.status)

            return (
              <article key={request.id} className={styles.request}>
                <div className={styles.requestTop}>
                  <div>
                    <span className={styles.category}>
                      {supportCategoryLabel(request.category)}
                    </span>
                    <h2>{request.subject}</h2>
                    <span className={styles.meta}>
                      {profile?.full_name?.trim() || 'Aluno'} ·{' '}
                      {profile?.email || 'E-mail não encontrado'} ·{' '}
                      {dateTime.format(new Date(request.created_at))}
                    </span>
                  </div>
                  <span className={`ds-badge ds-badge--${supportStatusTone(request.status)}`}>
                    {supportStatusLabel(request.status)}
                  </span>
                </div>

                <details className={styles.details}>
                  <summary>Ver mensagem</summary>
                  <p>{request.message}</p>
                </details>

                <form
                  action={updateSupportRequestStatusAction}
                  className={styles.actions}
                  aria-label={`Atualizar status da solicitação ${request.id.slice(0, 8)}`}
                >
                  <input type="hidden" name="requestId" value={request.id} />
                  {supportStatuses.map((status) => (
                    <button
                      key={status.id}
                      type="submit"
                      name="status"
                      value={status.id}
                      className={
                        status.id === currentStatus?.id
                          ? adminStyles.primaryButton
                          : adminStyles.smallButton
                      }
                      disabled={status.id === currentStatus?.id}
                    >
                      {status.label}
                    </button>
                  ))}
                </form>
              </article>
            )
          })}
        </div>
      )}

      <p className={styles.footerNote}>
        O aluno vê o status em `/app/suporte`. A conversa e a resposta continuam no e-mail da
        conta; este painel organiza a fila e o encerramento.
      </p>
    </>
  )
}
