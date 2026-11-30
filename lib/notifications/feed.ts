import type { InternalOrderStatus } from '@/lib/payments/types'
import { supportStatusLabel } from '@/lib/support/categories'

export type NotificationKind = 'order' | 'access' | 'exam' | 'support' | 'review'
export type NotificationTone = 'primary' | 'accent' | 'success' | 'warning' | 'neutral'

export type NotificationItem = {
  key: string
  kind: NotificationKind
  title: string
  body: string
  href: string
  createdAt: string
  tone: NotificationTone
}

type ProductRow = {
  title: string
  slug: string
  exams: { updated_at: string } | Array<{ updated_at: string }> | null
}

type OrderRow = {
  id: string
  status: InternalOrderStatus
  created_at: string
  paid_at: string | null
  order_items: Array<{ title_snapshot: string }> | null
}

type EntitlementRow = {
  id: string
  granted_at: string
  expires_at: string | null
  revoked_at: string | null
  products: ProductRow | ProductRow[] | null
}

type SupportRow = {
  id: string
  subject: string
  status: string
  created_at: string
  updated_at: string
}

type ReviewRow = {
  id: string
  status: string
  updated_at: string
  products: { title: string; slug: string } | Array<{ title: string; slug: string }> | null
}

function first<T>(value: T | T[] | null): T | null {
  if (!value) return null
  return Array.isArray(value) ? (value[0] ?? null) : value
}

function productLabel(order: OrderRow) {
  const titles = (order.order_items ?? []).map((item) => item.title_snapshot)
  if (titles.length === 0) return 'seu preparatório'
  if (titles.length === 1) return titles[0]
  return `${titles[0]} e mais ${titles.length - 1}`
}

export function buildNotifications(input: {
  orders: OrderRow[]
  entitlements: EntitlementRow[]
  supportRequests: SupportRow[]
  reviews: ReviewRow[]
}): NotificationItem[] {
  const now = Date.now()
  const items = new Map<string, NotificationItem>()

  for (const order of input.orders) {
    if (order.status === 'paid') {
      items.set(`order:${order.id}:paid`, {
        key: `order:${order.id}:paid`,
        kind: 'order',
        title: 'Pagamento confirmado',
        body: `Seu acesso a ${productLabel(order)} já está liberado na área do aluno.`,
        href: `/pedido/${order.id}`,
        createdAt: order.paid_at ?? order.created_at,
        tone: 'success',
      })
    }

    if (order.status === 'refunded' || order.status === 'chargeback') {
      items.set(`order:${order.id}:${order.status}`, {
        key: `order:${order.id}:${order.status}`,
        kind: 'order',
        title: order.status === 'refunded' ? 'Pagamento reembolsado' : 'Pagamento contestado',
        body: `O acesso vinculado a ${productLabel(order)} foi revogado.`,
        href: `/pedido/${order.id}`,
        createdAt: order.paid_at ?? order.created_at,
        tone: 'warning',
      })
    }
  }

  for (const entitlement of input.entitlements) {
    if (entitlement.revoked_at) continue

    const product = first(entitlement.products)
    if (!product) continue

    if (entitlement.expires_at) {
      const expiresAt = new Date(entitlement.expires_at).getTime()

      if (expiresAt <= now) {
        items.set(`access:${entitlement.id}:expired`, {
          key: `access:${entitlement.id}:expired`,
          kind: 'access',
          title: 'Seu acesso expirou',
          body: `O período de acesso ao preparatório ${product.title} terminou.`,
          href: '/catalogo',
          createdAt: entitlement.expires_at,
          tone: 'warning',
        })
      } else if (expiresAt - now <= 30 * 24 * 60 * 60 * 1000) {
        items.set(`access:${entitlement.id}:expiring`, {
          key: `access:${entitlement.id}:expiring`,
          kind: 'access',
          title: 'Seu acesso está perto do fim',
          body: `O acesso ao preparatório ${product.title} termina em ${new Intl.DateTimeFormat(
            'pt-BR',
            { dateStyle: 'long' }
          ).format(new Date(entitlement.expires_at))}.`,
          href: '/app/meus-pacotes',
          createdAt: new Date().toISOString(),
          tone: 'accent',
        })
      }
    }

    const exam = first(product.exams)
    if (exam && new Date(exam.updated_at).getTime() > new Date(entitlement.granted_at).getTime()) {
      items.set(`exam:${product.slug}:${exam.updated_at}`, {
        key: `exam:${product.slug}:${exam.updated_at}`,
        kind: 'exam',
        title: 'Edital atualizado',
        body: `A página de ${product.title} recebeu uma atualização. Confira as informações do concurso.`,
        href: `/concursos/${product.slug}`,
        createdAt: exam.updated_at,
        tone: 'primary',
      })
    }
  }

  for (const request of input.supportRequests) {
    if (request.status === 'open') continue

    items.set(`support:${request.id}:${request.status}`, {
      key: `support:${request.id}:${request.status}`,
      kind: 'support',
      title: 'Atualização na sua solicitação',
      body: `“${request.subject}” está como ${supportStatusLabel(request.status).toLowerCase()}.`,
      href: '/app/suporte',
      createdAt: request.updated_at,
      tone: request.status === 'resolved' ? 'success' : 'accent',
    })
  }

  for (const review of input.reviews) {
    if (review.status !== 'published' && review.status !== 'rejected') continue

    const product = first(review.products)
    items.set(`review:${review.id}:${review.status}`, {
      key: `review:${review.id}:${review.status}`,
      kind: 'review',
      title:
        review.status === 'published'
          ? 'Sua avaliação foi publicada'
          : 'Sua avaliação não foi publicada',
      body: product
        ? `A avaliação do preparatório ${product.title} foi revisada pela equipe.`
        : 'Sua avaliação foi revisada pela equipe.',
      href: product ? `/concursos/${product.slug}` : '/app/meus-pacotes',
      createdAt: review.updated_at,
      tone: review.status === 'published' ? 'success' : 'warning',
    })
  }

  return [...items.values()].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )
}
