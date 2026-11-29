import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, ReceiptText } from 'lucide-react'
import { PageHeader } from '@/components/patterns/page-header'
import { EmptyState } from '@/components/patterns/state-panel'
import { StudentShell } from '@/components/student/student-shell'
import { requireUser } from '@/lib/auth/session'
import { formatBRL } from '@/lib/format'
import {
  orderStatusLabels,
  orderStatusTones,
  paymentMethodLabel,
  resolveOrderStatus,
} from '@/lib/payments/order-display'
import type { InternalOrderStatus } from '@/lib/payments/types'
import { createClient } from '@/lib/supabase/server'
import styles from './pedidos.module.css'

export const metadata: Metadata = {
  title: 'Meus pedidos',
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

type ProductRelation = { slug: string; title: string } | Array<{ slug: string; title: string }> | null

type OrderItemRow = {
  id: string
  title_snapshot: string
  price_cents: number
  product_id: string
  products: ProductRelation
}

type PaymentRow = {
  id: string
  method: string
  status: string
  status_detail: string | null
  amount_cents: number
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
  order_items: OrderItemRow[] | null
  payments: PaymentRow[] | null
}

type OrderFilter = {
  id: string
  label: string
  statuses: InternalOrderStatus[] | null
}

const filters: OrderFilter[] = [
  { id: 'todos', label: 'Todos', statuses: null },
  { id: 'pagos', label: 'Pagos', statuses: ['paid'] },
  { id: 'pendentes', label: 'Aguardando', statuses: ['pending'] },
  {
    id: 'outros',
    label: 'Outros',
    statuses: ['failed', 'expired', 'refunded', 'chargeback', 'cancelled'],
  },
]

const revokedStatuses: InternalOrderStatus[] = ['refunded', 'chargeback']

function first<T>(value: T | T[] | null): T | null {
  if (!value) return null
  return Array.isArray(value) ? (value[0] ?? null) : value
}

export default async function StudentOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ filtro?: string }>
}) {
  const params = await searchParams
  const user = await requireUser('/app/pedidos')
  const supabase = await createClient()

  const [{ data: profile }, { data, error }] = await Promise.all([
    supabase.from('profiles').select('full_name, email').eq('id', user.id).maybeSingle(),
    supabase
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
          order_items ( id, title_snapshot, price_cents, product_id, products ( slug, title ) ),
          payments ( id, method, status, status_detail, amount_cents, created_at )
        `
      )
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(100)
      .returns<OrderRow[]>(),
  ])

  if (error) {
    throw new Error('Não foi possível carregar seus pedidos.')
  }

  const name = profile?.full_name?.trim() || user.email?.split('@')[0] || 'Aluno'
  const email = profile?.email || user.email || ''

  const orders = (data ?? []).map((order) => {
    const items = order.order_items ?? []
    const payments = [...(order.payments ?? [])].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
    const status = resolveOrderStatus(order.status, order.expires_at)
    const product = first(items[0]?.products ?? null)

    return {
      ...order,
      items,
      payments,
      status,
      productSlug: product?.slug ?? null,
    }
  })

  const activeFilter = filters.find((filter) => filter.id === params.filtro) ?? filters[0]
  const visibleOrders = orders.filter(
    (order) => !activeFilter.statuses || activeFilter.statuses.includes(order.status)
  )
  const paidOrders = orders.filter((order) => order.status === 'paid')
  const paidTotal = paidOrders.reduce((total, order) => total + order.total_cents, 0)

  return (
    <StudentShell
      user={{ name, email }}
      active="pedidos"
      section="Pedidos"
      backHref="/app"
      backLabel="Voltar para a sala de estudos"
    >
      <PageHeader
        kicker="Minha conta"
        title="Pedidos"
        description="Acompanhe compras, pagamentos e o acesso liberado pelos seus preparatórios."
        meta={
          <span>
            {orders.length} {orders.length === 1 ? 'pedido' : 'pedidos'}
          </span>
        }
        actions={
          <Link href="/catalogo" className="ds-button ds-button--secondary ds-button--sm">
            Ver preparatórios <ArrowRight size={14} aria-hidden="true" />
          </Link>
        }
      />

      {orders.length === 0 ? (
        <div className={styles.empty}>
          <EmptyState
            icon={<ReceiptText size={20} aria-hidden="true" />}
            title="Você ainda não fez um pedido."
            description="Quando escolher um preparatório, o pedido e o acesso aparecem aqui."
            action={
              <Link href="/catalogo" className="ds-button ds-button--primary ds-button--sm">
                Ver preparatórios <ArrowRight size={14} aria-hidden="true" />
              </Link>
            }
          />
        </div>
      ) : (
        <>
          <section className={styles.stats} aria-label="Resumo dos pedidos">
            <article className={styles.stat}>
              <strong>{orders.length}</strong>
              <span>{orders.length === 1 ? 'Pedido' : 'Pedidos'}</span>
            </article>
            <article className={styles.stat}>
              <strong>{paidOrders.length}</strong>
              <span>{paidOrders.length === 1 ? 'Pago' : 'Pagos'}</span>
            </article>
            <article className={styles.stat}>
              <strong>{formatBRL(paidTotal)}</strong>
              <span>Total investido</span>
            </article>
          </section>

          <nav className={styles.filters} aria-label="Filtrar pedidos">
            {filters.map((filter) => {
              const active = filter.id === activeFilter.id

              return (
                <Link
                  key={filter.id}
                  href={filter.id === 'todos' ? '/app/pedidos' : `/app/pedidos?filtro=${filter.id}`}
                  className={`${styles.filter} ${active ? styles.filterActive : ''}`}
                  aria-current={active ? 'page' : undefined}
                >
                  {filter.label}
                </Link>
              )
            })}
          </nav>

          {visibleOrders.length === 0 ? (
            <EmptyState
              kind="search"
              icon={<ReceiptText size={20} aria-hidden="true" />}
              title="Nenhum pedido neste filtro."
              description="Troque o filtro para ver o histórico completo."
              action={
                <Link href="/app/pedidos" className="ds-button ds-button--secondary ds-button--sm">
                  Ver todos os pedidos
                </Link>
              }
            />
          ) : (
            <div className={styles.list}>
              {visibleOrders.map((order) => {
                const latestPayment = order.payments[0] ?? null
                const method = latestPayment ? paymentMethodLabel(latestPayment.method) : '—'
                const isPending = order.status === 'pending'
                const canRetry =
                  (order.status === 'failed' || order.status === 'expired') &&
                  Boolean(order.productSlug)
                const isRevoked = revokedStatuses.includes(order.status)

                return (
                  <article
                    key={order.id}
                    className={styles.order}
                    aria-label={`Pedido ${order.id.slice(0, 8)}`}
                  >
                    <div className={styles.orderTop}>
                      <div>
                        <span className={styles.orderNumber}>
                          Pedido {order.id.slice(0, 8)}
                        </span>
                        <time className={styles.orderDate} dateTime={order.created_at}>
                          {shortDate.format(new Date(order.created_at))}
                        </time>
                      </div>
                      <span className={`ds-badge ds-badge--${orderStatusTones[order.status]}`}>
                        {orderStatusLabels[order.status]}
                      </span>
                    </div>

                    <ul className={styles.items}>
                      {order.items.length === 0 ? (
                        <li>
                          <span>Preparatório</span>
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
                        <dd>{method}</dd>
                      </div>
                      <div>
                        <dt>{order.paid_at ? 'Pago em' : 'Criado em'}</dt>
                        <dd>
                          <time dateTime={order.paid_at ?? order.created_at}>
                            {shortDate.format(new Date(order.paid_at ?? order.created_at))}
                          </time>
                        </dd>
                      </div>
                    </dl>

                    {isPending && order.expires_at ? (
                      <p className={styles.note}>
                        Aguardando confirmação. O Pix expira em{' '}
                        <time dateTime={order.expires_at}>
                          {dateTime.format(new Date(order.expires_at))}
                        </time>
                        .
                      </p>
                    ) : null}

                    {order.status === 'expired' ? (
                      <p className={styles.note}>
                        Este pedido expirou. Você pode gerar um novo checkout.
                      </p>
                    ) : null}

                    {order.status === 'failed' ? (
                      <p className={styles.note}>
                        O pagamento não foi concluído. Nenhum valor foi liberado.
                      </p>
                    ) : null}

                    {isRevoked ? (
                      <p className={styles.note}>
                        O acesso vinculado a este pedido foi revogado.
                      </p>
                    ) : null}

                    <div className={styles.actions}>
                      <Link
                        href={`/pedido/${order.id}`}
                        className="ds-button ds-button--secondary ds-button--sm"
                      >
                        Ver pedido
                      </Link>

                      {isPending ? (
                        <Link
                          href={`/pedido/${order.id}`}
                          className="ds-button ds-button--primary ds-button--sm"
                        >
                          Finalizar pagamento <ArrowRight size={14} aria-hidden="true" />
                        </Link>
                      ) : null}

                      {canRetry && order.productSlug ? (
                        <Link
                          href={`/checkout/${order.productSlug}`}
                          className="ds-button ds-button--primary ds-button--sm"
                        >
                          Tentar novamente <ArrowRight size={14} aria-hidden="true" />
                        </Link>
                      ) : null}
                    </div>
                  </article>
                )
              })}
            </div>
          )}

          <p className={styles.supportNote}>
            Precisa de ajuda com um pedido?{' '}
            <Link href="/contato">Fale com o suporte</Link>.
          </p>
        </>
      )}
    </StudentShell>
  )
}
