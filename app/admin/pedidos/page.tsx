import type { Metadata } from 'next'
import Link from 'next/link'
import {
  CheckCircle2,
  Clock3,
  ExternalLink,
  Info,
  ReceiptText,
  TriangleAlert,
  UserRound,
} from 'lucide-react'
import { EmptyState } from '@/components/patterns/state-panel'
import { requireAdmin } from '@/lib/auth/admin'
import { formatBRL } from '@/lib/format'
import {
  orderStatusLabels,
  orderStatusTones,
  paymentMethodLabel,
  paymentStatusLabel,
  resolveOrderStatus,
} from '@/lib/payments/order-display'
import type { InternalOrderStatus } from '@/lib/payments/types'
import adminStyles from '@/components/admin/admin.module.css'
import styles from './pedidos.module.css'

export const metadata: Metadata = {
  title: 'Pedidos',
}

const dateTime = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'America/Sao_Paulo',
})

type Relation<T> = T | T[] | null

type ProfileRow = {
  full_name: string
  email: string
}

type CouponRow = {
  code: string
}

type ProductRow = {
  slug: string
  title: string
}

type OrderItemRow = {
  id: string
  title_snapshot: string
  price_cents: number
  product_id: string
  products: Relation<ProductRow>
}

type PaymentRow = {
  id: string
  method: string
  status: string
  status_detail: string | null
  amount_cents: number
  provider_payment_id: string | null
  created_at: string
}

type OrderRow = {
  id: string
  status: InternalOrderStatus
  subtotal_cents: number
  discount_cents: number
  total_cents: number
  created_at: string
  paid_at: string | null
  expires_at: string | null
  provider_order_id: string | null
  profiles: Relation<ProfileRow>
  coupons: Relation<CouponRow>
  order_items: OrderItemRow[] | null
  payments: PaymentRow[] | null
}

type StatusFilter = {
  id: string
  label: string
  statuses: InternalOrderStatus[] | null
}

const filters: StatusFilter[] = [
  { id: 'todos', label: 'Todos', statuses: null },
  { id: 'paid', label: 'Pagos', statuses: ['paid'] },
  { id: 'pending', label: 'Aguardando', statuses: ['pending'] },
  { id: 'failed', label: 'Falhas', statuses: ['failed', 'expired', 'cancelled'] },
  { id: 'refunded', label: 'Estornos', statuses: ['refunded', 'chargeback'] },
]

const attentionStatuses = new Set<InternalOrderStatus>([
  'failed',
  'expired',
  'cancelled',
  'refunded',
  'chargeback',
])

function first<T>(value: Relation<T>): T | null {
  if (!value) return null
  return Array.isArray(value) ? (value[0] ?? null) : value
}

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>
}) {
  const { supabase } = await requireAdmin('/admin/pedidos')
  const params = await searchParams
  const query = (params.q ?? '').trim()
  const normalizedQuery = query.toLocaleLowerCase('pt-BR')
  const activeFilter = filters.find((filter) => filter.id === params.status) ?? filters[0]

  const { data, error } = await supabase
    .from('orders')
    .select(
      `
        id,
        status,
        subtotal_cents,
        discount_cents,
        total_cents,
        created_at,
        paid_at,
        expires_at,
        provider_order_id,
        profiles ( full_name, email ),
        coupons ( code ),
        order_items ( id, title_snapshot, price_cents, product_id, products ( slug, title ) ),
        payments ( id, method, status, status_detail, amount_cents, provider_payment_id, created_at )
      `
    )
    .order('created_at', { ascending: false })
    .limit(300)
    .returns<OrderRow[]>()

  if (error) {
    throw new Error('Não foi possível carregar os pedidos.')
  }

  const orders = (data ?? []).map((order) => {
    const profile = first(order.profiles)
    const coupon = first(order.coupons)
    const items = order.order_items ?? []
    const payments = [...(order.payments ?? [])].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
    const status = resolveOrderStatus(order.status, order.expires_at)

    return {
      ...order,
      profile,
      coupon,
      items,
      payments,
      status,
    }
  })

  const paidCount = orders.filter((order) => order.status === 'paid').length
  const pendingCount = orders.filter((order) => order.status === 'pending').length
  const attentionCount = orders.filter((order) => attentionStatuses.has(order.status)).length

  const visibleOrders = orders.filter((order) => {
    if (activeFilter.statuses && !activeFilter.statuses.includes(order.status)) {
      return false
    }

    if (!normalizedQuery) return true

    const searchText = [
      order.id,
      order.provider_order_id ?? '',
      order.profile?.full_name ?? '',
      order.profile?.email ?? '',
      order.coupon?.code ?? '',
      ...order.items.flatMap((item) => [
        item.title_snapshot,
        first(item.products)?.title ?? '',
      ]),
    ]
      .join(' ')
      .toLocaleLowerCase('pt-BR')

    return searchText.includes(normalizedQuery)
  })

  const hasFilters = activeFilter.id !== 'todos' || Boolean(query)

  return (
    <>
      <header className={adminStyles.pageHead}>
        <div>
          <span className={adminStyles.eyebrow}>OPERAÇÃO</span>
          <h1 className={adminStyles.title}>Pedidos</h1>
          <p className={adminStyles.description}>
            Acompanhe pagamentos, falhas e estornos. Esta tela é somente leitura;
            reembolsos e estornos são processados no Mercado Pago.
          </p>
        </div>
      </header>

      <section className={adminStyles.statsGrid} aria-label="Resumo dos pedidos">
        <article className={adminStyles.statCard}>
          <span className={adminStyles.statIcon}>
            <ReceiptText size={15} aria-hidden="true" />
          </span>
          <strong className={adminStyles.statValue}>{orders.length}</strong>
          <span className={adminStyles.statLabel}>Pedidos recentes</span>
          <span className={adminStyles.statHint}>Base dos últimos 300 pedidos</span>
        </article>

        <article className={adminStyles.statCard}>
          <span className={adminStyles.statIcon}>
            <CheckCircle2 size={15} aria-hidden="true" />
          </span>
          <strong className={adminStyles.statValue}>{paidCount}</strong>
          <span className={adminStyles.statLabel}>Pagos</span>
          <span className={adminStyles.statHint}>Pagamento confirmado</span>
        </article>

        <article className={adminStyles.statCard}>
          <span className={adminStyles.statIcon}>
            <Clock3 size={15} aria-hidden="true" />
          </span>
          <strong className={adminStyles.statValue}>{pendingCount}</strong>
          <span className={adminStyles.statLabel}>Aguardando</span>
          <span className={adminStyles.statHint}>Pix ou cartão em confirmação</span>
        </article>

        <article className={adminStyles.statCard}>
          <span className={adminStyles.statIcon}>
            <TriangleAlert size={15} aria-hidden="true" />
          </span>
          <strong className={adminStyles.statValue}>{attentionCount}</strong>
          <span className={adminStyles.statLabel}>Falhas e estornos</span>
          <span className={adminStyles.statHint}>Requer acompanhamento</span>
        </article>
      </section>

      <form method="get" className={styles.filters}>
        <label className={styles.filterField}>
          <span className="ds-label">Status</span>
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
            placeholder="E-mail, nome, produto ou ID do pedido"
          />
        </label>

        <div className={styles.filterActions}>
          <button type="submit" className="ds-button ds-button--secondary ds-button--sm">
            Filtrar
          </button>
          {hasFilters ? (
            <Link href="/admin/pedidos" className="ds-button ds-button--ghost ds-button--sm">
              Limpar
            </Link>
          ) : null}
        </div>
      </form>

      {orders.length > 0 ? (
        <p className={styles.resultNote}>
          {visibleOrders.length} {visibleOrders.length === 1 ? 'pedido' : 'pedidos'} no
          filtro. Busca e filtros consideram os {orders.length} pedidos mais recentes.
        </p>
      ) : null}

      {orders.length === 0 ? (
        <div className={styles.empty}>
          <EmptyState
            icon={<ReceiptText size={20} aria-hidden="true" />}
            title="Nenhum pedido recebido ainda."
            description="Quando um aluno iniciar um checkout, o pedido aparece aqui para acompanhamento."
          />
        </div>
      ) : visibleOrders.length === 0 ? (
        <EmptyState
          kind="search"
          icon={<ReceiptText size={20} aria-hidden="true" />}
          title="Nenhum pedido encontrado."
          description="Tente outro termo ou remova o filtro de status."
          action={
            <Link href="/admin/pedidos" className="ds-button ds-button--secondary ds-button--sm">
              Limpar filtros
            </Link>
          }
        />
      ) : (
        <div className={styles.list}>
          {visibleOrders.map((order) => {
            const latestPayment = order.payments[0] ?? null
            const paymentSummary = latestPayment
              ? `${paymentMethodLabel(latestPayment.method)} · ${paymentStatusLabel(latestPayment.status)}`
              : '—'

            return (
              <article key={order.id} className={styles.orderCard}>
                <div className={styles.orderTop}>
                  <div>
                    <span className={styles.orderNumber}>
                      Pedido {order.id.slice(0, 8)}
                    </span>
                    <span className={styles.orderDate}>
                      {dateTime.format(new Date(order.created_at))}
                    </span>
                  </div>
                  <span className={`ds-badge ds-badge--${orderStatusTones[order.status]}`}>
                    {orderStatusLabels[order.status]}
                  </span>
                </div>

                <div className={styles.buyer}>
                  <span className={styles.buyerIcon}>
                    <UserRound size={15} aria-hidden="true" />
                  </span>
                  <div>
                    <strong>{order.profile?.full_name?.trim() || 'Aluno'}</strong>
                    <span>{order.profile?.email || 'E-mail não encontrado'}</span>
                  </div>
                </div>

                <ul className={styles.products}>
                  {order.items.length === 0 ? (
                    <li>
                      <span>Preparatório não identificado</span>
                      <strong>{formatBRL(order.total_cents)}</strong>
                    </li>
                  ) : (
                    order.items.map((item) => (
                      <li key={item.id}>
                        <span>{item.title_snapshot}</span>
                        <strong>{formatBRL(item.price_cents)}</strong>
                      </li>
                    ))
                  )}
                </ul>

                <dl className={styles.meta}>
                  <div>
                    <dt>Total</dt>
                    <dd>{formatBRL(order.total_cents)}</dd>
                  </div>
                  <div>
                    <dt>Pagamento</dt>
                    <dd>{paymentSummary}</dd>
                  </div>
                  <div>
                    <dt>Pago em</dt>
                    <dd>{order.paid_at ? dateTime.format(new Date(order.paid_at)) : '—'}</dd>
                  </div>
                  <div>
                    <dt>Desconto</dt>
                    <dd>
                      {order.discount_cents > 0
                        ? `- ${formatBRL(order.discount_cents)}`
                        : '—'}
                    </dd>
                  </div>
                </dl>

                <details className={styles.details}>
                  <summary>Detalhes do pedido</summary>

                  <div className={styles.detailGrid}>
                    <section className={styles.detailSection}>
                      <h2>Itens</h2>
                      <ul className={styles.itemList}>
                        {order.items.map((item) => (
                          <li key={item.id}>
                            <span>{item.title_snapshot}</span>
                            <strong>{formatBRL(item.price_cents)}</strong>
                          </li>
                        ))}
                      </ul>
                    </section>

                    <section className={styles.detailSection}>
                      <h2>Pagamentos</h2>
                      {order.payments.length === 0 ? (
                        <p>Nenhum pagamento registrado.</p>
                      ) : (
                        <ul className={styles.paymentList}>
                          {order.payments.map((payment) => (
                            <li key={payment.id}>
                              <span>
                                {paymentMethodLabel(payment.method)} ·{' '}
                                {paymentStatusLabel(payment.status)}
                                <small>
                                  {formatBRL(payment.amount_cents)} ·{' '}
                                  {dateTime.format(new Date(payment.created_at))}
                                </small>
                                {payment.provider_payment_id ? (
                                  <code>{payment.provider_payment_id}</code>
                                ) : null}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </section>

                    <section className={styles.detailSection}>
                      <h2>Identificadores</h2>
                      <dl className={styles.ids}>
                        <div>
                          <dt>Pedido</dt>
                          <dd>
                            <code>{order.id}</code>
                          </dd>
                        </div>
                        <div>
                          <dt>Mercado Pago</dt>
                          <dd>
                            <code>{order.provider_order_id || '—'}</code>
                          </dd>
                        </div>
                        <div>
                          <dt>Cupom</dt>
                          <dd>{order.coupon?.code || '—'}</dd>
                        </div>
                        <div>
                          <dt>Expira em</dt>
                          <dd>
                            {order.expires_at
                              ? dateTime.format(new Date(order.expires_at))
                              : '—'}
                          </dd>
                        </div>
                      </dl>
                    </section>
                  </div>
                </details>

                <div className={styles.actions}>
                  <Link
                    href={`/pedido/${order.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="ds-button ds-button--secondary ds-button--sm"
                  >
                    Abrir página do pedido <ExternalLink size={13} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            )
          })}
        </div>
      )}

      <p className={styles.footerNote}>
        <Info size={12} aria-hidden="true" />
        Reembolsos e estornos são feitos no painel do Mercado Pago. Registre a decisão e o
        comprovante no atendimento ao aluno.
      </p>
    </>
  )
}
