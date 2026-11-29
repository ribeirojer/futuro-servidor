import type { Metadata } from 'next'
import Link from 'next/link'
import {
  BookOpenCheck,
  ChartNoAxesCombined,
  CheckCircle2,
  GraduationCap,
  ReceiptText,
  Star,
  TrendingUp,
  Users,
  WalletCards,
} from 'lucide-react'
import { EmptyState } from '@/components/patterns/state-panel'
import { requireAdmin } from '@/lib/auth/admin'
import { formatBRL } from '@/lib/format'
import { createAdminClient } from '@/lib/supabase/admin'
import adminStyles from '@/components/admin/admin.module.css'
import styles from './relatorios.module.css'

export const metadata: Metadata = {
  title: 'Relatórios',
  robots: { index: false, follow: false },
}

type PeriodId = '30d' | '90d' | '365d' | 'all'

type Period = {
  id: PeriodId
  label: string
  days: number | null
}

type OrderRow = {
  id: string
  status: string
  total_cents: number
  created_at: string
}

type BuyerRow = {
  full_name: string
  email: string
}

type PaidOrderRow = {
  id: string
  total_cents: number
  paid_at: string | null
  created_at: string
  profiles: BuyerRow | BuyerRow[] | null
  order_items: Array<{ title_snapshot: string; price_cents: number }> | null
}

type EntitlementRow = {
  user_id: string
  expires_at: string | null
  revoked_at: string | null
}

type ProgressRow = {
  user_id: string
  completed_at: string | null
}

type ReviewRow = {
  rating: number
  status: string
}

const periods: Period[] = [
  { id: '30d', label: '30 dias', days: 30 },
  { id: '90d', label: '90 dias', days: 90 },
  { id: '365d', label: '12 meses', days: 365 },
  { id: 'all', label: 'Todo o período', days: null },
]

const shortDateTime = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'America/Sao_Paulo',
})

function first<T>(value: T | T[] | null): T | null {
  if (!value) return null
  return Array.isArray(value) ? (value[0] ?? null) : value
}

function getPeriodStart(days: number | null) {
  if (!days) return null
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()
}

function buildReport(input: {
  orders: OrderRow[]
  paidOrders: PaidOrderRow[]
  entitlements: EntitlementRow[]
  progress: ProgressRow[]
  reviews: ReviewRow[]
  totalStudents: number
}) {
  const now = Date.now()
  const revenue = input.paidOrders.reduce((total, order) => total + order.total_cents, 0)
  const paidCount = input.paidOrders.length
  const ticket = paidCount > 0 ? revenue / paidCount : 0
  const createdCount = input.orders.length
  const paidCreated = input.orders.filter((order) => order.status === 'paid').length
  const conversion = createdCount > 0 ? (paidCreated / createdCount) * 100 : 0
  const failedCreated = input.orders.filter((order) =>
    ['failed', 'expired', 'cancelled'].includes(order.status)
  ).length

  const activeUserIds = new Set(
    input.entitlements
      .filter((entitlement) => {
        if (entitlement.revoked_at) return false
        return !entitlement.expires_at || new Date(entitlement.expires_at).getTime() > now
      })
      .map((entitlement) => entitlement.user_id)
  )

  const completedStudents = new Set(input.progress.map((row) => row.user_id))
  const publishedReviews = input.reviews.filter((review) => review.status === 'published')
  const pendingReviews = input.reviews.filter((review) => review.status === 'pending').length
  const averageRating = publishedReviews.length
    ? publishedReviews.reduce((total, review) => total + review.rating, 0) /
      publishedReviews.length
    : null

  const productMap = new Map<string, { title: string; count: number; grossCents: number }>()
  for (const order of input.paidOrders) {
    for (const item of order.order_items ?? []) {
      const current = productMap.get(item.title_snapshot) ?? {
        title: item.title_snapshot,
        count: 0,
        grossCents: 0,
      }
      current.count += 1
      current.grossCents += item.price_cents
      productMap.set(item.title_snapshot, current)
    }
  }

  const topProducts = [...productMap.values()]
    .sort((a, b) => b.grossCents - a.grossCents)
    .slice(0, 6)

  const recentOrders = input.paidOrders.slice(0, 6).map((order) => ({
    ...order,
    buyer: first(order.profiles),
  }))

  return {
    revenue,
    paidCount,
    ticket,
    conversion,
    createdCount,
    paidCreated,
    failedCreated,
    activeStudents: activeUserIds.size,
    totalStudents: input.totalStudents,
    completedLessons: input.progress.length,
    completedStudents: completedStudents.size,
    publishedReviews: publishedReviews.length,
    pendingReviews,
    averageRating,
    topProducts,
    recentOrders,
    generatedAt: shortDateTime.format(new Date()),
  }
}

export default async function AdminReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ periodo?: string }>
}) {
  await requireAdmin('/admin/relatorios')
  const params = await searchParams
  const activePeriod = periods.find((period) => period.id === params.periodo) ?? periods[0]
  const startIso = getPeriodStart(activePeriod.days)
  // A página já passou por requireAdmin; o service role evita que o RLS oculte
  // progresso e métricas de outros alunos. Nada disso é enviado ao cliente além dos agregados.
  const reporting = createAdminClient()

  let ordersQuery = reporting
    .from('orders')
    .select('id, status, total_cents, created_at')
    .limit(2000)
  if (startIso) ordersQuery = ordersQuery.gte('created_at', startIso)

  let paidOrdersQuery = reporting
    .from('orders')
    .select(
      `
        id,
        total_cents,
        paid_at,
        created_at,
        profiles ( full_name, email ),
        order_items ( title_snapshot, price_cents )
      `
    )
    .eq('status', 'paid')
    .order('paid_at', { ascending: false })
    .limit(2000)
  if (startIso) paidOrdersQuery = paidOrdersQuery.gte('paid_at', startIso)

  let progressQuery = reporting
    .from('lesson_progress')
    .select('user_id, completed_at')
    .not('completed_at', 'is', null)
    .limit(5000)
  if (startIso) progressQuery = progressQuery.gte('completed_at', startIso)

  const [orders, paidOrders, entitlements, progress, reviews, students] = await Promise.all([
    ordersQuery.returns<OrderRow[]>(),
    paidOrdersQuery.returns<PaidOrderRow[]>(),
    reporting
      .from('entitlements')
      .select('user_id, expires_at, revoked_at')
      .limit(5000)
      .returns<EntitlementRow[]>(),
    progressQuery.returns<ProgressRow[]>(),
    reporting
      .from('product_reviews')
      .select('rating, status')
      .limit(2000)
      .returns<ReviewRow[]>(),
    reporting
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .eq('role', 'student'),
  ])

  const errors = [
    orders.error,
    paidOrders.error,
    entitlements.error,
    progress.error,
    reviews.error,
    students.error,
  ].filter(Boolean)

  if (errors.length > 0) {
    console.error('Falha ao carregar relatórios:', errors)
    throw new Error('Não foi possível carregar os relatórios.')
  }

  const report = buildReport({
    orders: orders.data ?? [],
    paidOrders: paidOrders.data ?? [],
    entitlements: entitlements.data ?? [],
    progress: progress.data ?? [],
    reviews: reviews.data ?? [],
    totalStudents: students.count ?? 0,
  })

  return (
    <>
      <header className={adminStyles.pageHead}>
        <div>
          <span className={adminStyles.eyebrow}>INTELIGÊNCIA OPERACIONAL</span>
          <h1 className={adminStyles.title}>Relatórios</h1>
          <p className={adminStyles.description}>
            Receita, conversão de pedidos, alunos ativos, aulas concluídas e avaliações.
            Dados calculados em tempo real a partir do catálogo e do checkout.
          </p>
        </div>
      </header>

      <nav className={styles.periods} aria-label="Período do relatório">
        {periods.map((period) => {
          const active = period.id === activePeriod.id
          return (
            <Link
              key={period.id}
              href={
                period.id === '30d'
                  ? '/admin/relatorios'
                  : `/admin/relatorios?periodo=${period.id}`
              }
              className={`${styles.period} ${active ? styles.periodActive : ''}`}
              aria-current={active ? 'page' : undefined}
            >
              {period.label}
            </Link>
          )
        })}
      </nav>

      <p className={styles.periodNote}>
        Receita considera pedidos com pagamento confirmado no período selecionado.
        Conversão compara pedidos pagos e pedidos criados no mesmo período.
      </p>

      <div className={styles.sectionHead}>
        <h2>Comercial</h2>
        <span>{activePeriod.label}</span>
      </div>

      <section className={adminStyles.statsGrid} aria-label="Indicadores comerciais">
        <article className={adminStyles.statCard}>
          <span className={adminStyles.statIcon}>
            <WalletCards size={15} aria-hidden="true" />
          </span>
          <strong className={adminStyles.statValue}>{formatBRL(report.revenue)}</strong>
          <span className={adminStyles.statLabel}>Receita confirmada</span>
          <span className={adminStyles.statHint}>Pagamentos aprovados no período</span>
        </article>

        <article className={adminStyles.statCard}>
          <span className={adminStyles.statIcon}>
            <ReceiptText size={15} aria-hidden="true" />
          </span>
          <strong className={adminStyles.statValue}>{report.paidCount}</strong>
          <span className={adminStyles.statLabel}>Pedidos pagos</span>
          <span className={adminStyles.statHint}>Ticket médio de {formatBRL(report.ticket)}</span>
        </article>

        <article className={adminStyles.statCard}>
          <span className={adminStyles.statIcon}>
            <TrendingUp size={15} aria-hidden="true" />
          </span>
          <strong className={adminStyles.statValue}>
            {report.conversion.toFixed(1).replace('.', ',')}%
          </strong>
          <span className={adminStyles.statLabel}>Conversão de pedidos</span>
          <span className={adminStyles.statHint}>
            {report.paidCreated} de {report.createdCount}{' '}
            {report.createdCount === 1 ? 'pedido criado' : 'pedidos criados'}
          </span>
        </article>

        <article className={adminStyles.statCard}>
          <span className={adminStyles.statIcon}>
            <CheckCircle2 size={15} aria-hidden="true" />
          </span>
          <strong className={adminStyles.statValue}>{report.failedCreated}</strong>
          <span className={adminStyles.statLabel}>Pedidos com falha</span>
          <span className={adminStyles.statHint}>Falhas, expirados e cancelados no período</span>
        </article>
      </section>

      <div className={styles.sectionHead}>
        <h2>Alunos e conteúdo</h2>
        <span>Estado atual</span>
      </div>

      <section className={adminStyles.statsGrid} aria-label="Indicadores de alunos e conteúdo">
        <article className={adminStyles.statCard}>
          <span className={adminStyles.statIcon}>
            <Users size={15} aria-hidden="true" />
          </span>
          <strong className={adminStyles.statValue}>{report.activeStudents}</strong>
          <span className={adminStyles.statLabel}>Alunos ativos</span>
          <span className={adminStyles.statHint}>
            Com acesso vigente · {report.totalStudents}{' '}
            {report.totalStudents === 1 ? 'aluno cadastrado' : 'alunos cadastrados'}
          </span>
        </article>

        <article className={adminStyles.statCard}>
          <span className={adminStyles.statIcon}>
            <BookOpenCheck size={15} aria-hidden="true" />
          </span>
          <strong className={adminStyles.statValue}>{report.completedLessons}</strong>
          <span className={adminStyles.statLabel}>Aulas concluídas</span>
          <span className={adminStyles.statHint}>
            {report.completedStudents === 1
              ? '1 aluno concluiu aulas no período'
              : `${report.completedStudents} alunos concluíram aulas no período`}
          </span>
        </article>

        <article className={adminStyles.statCard}>
          <span className={adminStyles.statIcon}>
            <Star size={15} aria-hidden="true" />
          </span>
          <strong className={adminStyles.statValue}>{report.publishedReviews}</strong>
          <span className={adminStyles.statLabel}>Avaliações publicadas</span>
          <span className={adminStyles.statHint}>
            {report.pendingReviews} aguardando moderação
          </span>
        </article>

        <article className={adminStyles.statCard}>
          <span className={adminStyles.statIcon}>
            <GraduationCap size={15} aria-hidden="true" />
          </span>
          <strong className={adminStyles.statValue}>
            {report.averageRating === null
              ? '—'
              : report.averageRating.toFixed(1).replace('.', ',')}
          </strong>
          <span className={adminStyles.statLabel}>Nota média</span>
          <span className={adminStyles.statHint}>Avaliações publicadas</span>
        </article>
      </section>

      <div className={styles.columns}>
        <section className={adminStyles.panel} aria-labelledby="top-products-title">
          <header className={adminStyles.panelHead}>
            <div>
              <h2 id="top-products-title" className={adminStyles.panelTitle}>
                Preparatórios por valor vendido
              </h2>
              <p className={adminStyles.panelText}>
                Receita bruta dos itens nos pedidos pagos do período, antes de cupons.
              </p>
            </div>
          </header>
          <div className={adminStyles.panelBody}>
            {report.topProducts.length === 0 ? (
              <EmptyState
                size="compact"
                title="Nenhuma venda no período."
                description="Quando um pedido for pago, os preparatórios aparecem aqui."
              />
            ) : (
              <div className={styles.rankList}>
                {report.topProducts.map((product, index) => (
                  <div key={product.title} className={styles.rankRow}>
                    <span className={styles.rankPosition}>
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className={styles.rankMain}>
                      <strong>{product.title}</strong>
                      <span>
                        {product.count}{' '}
                        {product.count === 1 ? 'item vendido' : 'itens vendidos'}
                      </span>
                    </span>
                    <strong className={styles.rankValue}>{formatBRL(product.grossCents)}</strong>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className={adminStyles.panel} aria-labelledby="recent-orders-title">
          <header className={adminStyles.panelHead}>
            <div>
              <h2 id="recent-orders-title" className={adminStyles.panelTitle}>
                Últimos pedidos pagos
              </h2>
              <p className={adminStyles.panelText}>Pagamentos confirmados no período.</p>
            </div>
          </header>
          <div className={adminStyles.panelBody}>
            {report.recentOrders.length === 0 ? (
              <EmptyState
                size="compact"
                title="Nenhum pedido pago."
                description="Os pedidos aparecem aqui após a confirmação do pagamento."
              />
            ) : (
              <div className={styles.recentList}>
                {report.recentOrders.map((order) => (
                  <div key={order.id} className={styles.recentRow}>
                    <div>
                      <strong>{order.buyer?.full_name?.trim() || 'Aluno'}</strong>
                      <span>{order.buyer?.email || 'E-mail não encontrado'}</span>
                    </div>
                    <div className={styles.recentMeta}>
                      <strong>{formatBRL(order.total_cents)}</strong>
                      <span>
                        {order.paid_at
                          ? shortDateTime.format(new Date(order.paid_at))
                          : shortDateTime.format(new Date(order.created_at))}
                      </span>
                    </div>
                  </div>
                ))}
                <Link href="/admin/pedidos" className={styles.allOrders}>
                  Ver todos os pedidos <ChartNoAxesCombined size={13} aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>
        </section>
      </div>

      <p className={styles.footerNote}>
        Relatório gerado em {report.generatedAt}. Receita bruta por item não desconta cupons;
        a receita confirmada usa o total dos pedidos pagos.
      </p>
    </>
  )
}
