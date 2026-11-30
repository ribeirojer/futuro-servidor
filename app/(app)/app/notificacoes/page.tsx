import type { Metadata } from 'next'
import Link from 'next/link'
import {
  ArrowRight,
  Bell,
  Clock3,
  FileText,
  LifeBuoy,
  ReceiptText,
  Star,
} from 'lucide-react'
import { PageHeader } from '@/components/patterns/page-header'
import { EmptyState } from '@/components/patterns/state-panel'
import { StudentShell } from '@/components/student/student-shell'
import { requireUser } from '@/lib/auth/session'
import { createClient } from '@/lib/supabase/server'
import { buildNotifications, type NotificationKind } from '@/lib/notifications/feed'
import { markNotificationsReadAction } from '@/lib/notifications/actions'
import styles from './notificacoes.module.css'

export const metadata: Metadata = {
  title: 'Notificações',
  robots: { index: false, follow: false },
}

const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'America/Sao_Paulo',
})

const kindLabels: Record<NotificationKind, string> = {
  order: 'Pedido',
  access: 'Acesso',
  exam: 'Edital',
  support: 'Suporte',
  review: 'Avaliação',
}

function kindIcon(kind: NotificationKind) {
  if (kind === 'order') return ReceiptText
  if (kind === 'access') return Clock3
  if (kind === 'exam') return FileText
  if (kind === 'support') return LifeBuoy
  return Star
}

export default async function NotificationsPage({
  searchParams,
}: {
  searchParams: Promise<{ lidas?: string; erro?: string }>
}) {
  const params = await searchParams
  const user = await requireUser('/app/notificacoes')
  const supabase = await createClient()

  const [
    { data: profile },
    { data: orders, error: ordersError },
    { data: entitlements, error: entitlementsError },
    { data: supportRequests, error: supportError },
    { data: reviews, error: reviewsError },
    { data: reads, error: readsError },
  ] = await Promise.all([
    supabase.from('profiles').select('full_name, email').eq('id', user.id).maybeSingle(),
    supabase
      .from('orders')
      .select('id, status, created_at, paid_at, order_items ( title_snapshot )')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(50),
    supabase
      .from('entitlements')
      .select(
        'id, granted_at, expires_at, revoked_at, products ( title, slug, exams ( updated_at ) )'
      )
      .eq('user_id', user.id),
    supabase
      .from('support_requests')
      .select('id, subject, status, created_at, updated_at')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false })
      .limit(50),
    supabase
      .from('product_reviews')
      .select('id, status, updated_at, products ( title, slug )')
      .eq('user_id', user.id)
      .limit(50),
    supabase
      .from('notification_reads')
      .select('notification_key')
      .eq('user_id', user.id),
  ])

  const errors = [ordersError, entitlementsError, supportError, reviewsError, readsError].filter(
    Boolean
  )

  if (errors.length > 0) {
    console.error('Falha ao carregar notificações:', errors)
    throw new Error('Não foi possível carregar suas notificações.')
  }

  const name = profile?.full_name?.trim() || user.email?.split('@')[0] || 'Aluno'
  const email = profile?.email || user.email || ''

  const notifications = buildNotifications({
    orders: orders ?? [],
    entitlements: entitlements ?? [],
    supportRequests: supportRequests ?? [],
    reviews: reviews ?? [],
  })
  const readKeys = new Set((reads ?? []).map((item) => item.notification_key))
  const unread = notifications.filter((item) => !readKeys.has(item.key))
  const unreadCount = unread.length

  return (
    <StudentShell
      user={{ name, email }}
      active="notificacoes"
      section="Notificações"
      backHref="/app"
      backLabel="Voltar para a sala de estudos"
    >
      <PageHeader
        kicker="Minha conta"
        title="Notificações"
        description="Avisos sobre pedidos, acesso, edital, suporte e avaliações, em um só lugar."
        meta={
          <span>
            {unreadCount === 0
              ? 'Tudo em dia'
              : `${unreadCount} ${unreadCount === 1 ? 'não lida' : 'não lidas'}`}
          </span>
        }
        actions={
          unreadCount > 0 ? (
            <form action={markNotificationsReadAction}>
              <input
                type="hidden"
                name="keys"
                value={JSON.stringify(notifications.map((item) => item.key))}
              />
              <button type="submit" className="ds-button ds-button--secondary ds-button--sm">
                <Bell size={14} aria-hidden="true" /> Marcar todas como lidas
              </button>
            </form>
          ) : undefined
        }
      />

      {params.lidas === '1' ? (
        <div className="ds-alert ds-alert--success" role="status">
          Notificações marcadas como lidas.
        </div>
      ) : null}

      {params.erro === '1' ? (
        <div className="ds-alert ds-alert--danger" role="alert">
          Não foi possível atualizar as notificações. Tente novamente.
        </div>
      ) : null}

      {notifications.length === 0 ? (
        <div className={styles.empty}>
          <EmptyState
            icon={<Bell size={20} aria-hidden="true" />}
            title="Nenhum aviso por enquanto."
            description="Quando houver uma atualização de pedido, acesso, edital, suporte ou avaliação, ela aparece aqui."
            action={
              <Link href="/app/meus-pacotes" className="ds-button ds-button--secondary ds-button--sm">
                Ver meus pacotes <ArrowRight size={14} aria-hidden="true" />
              </Link>
            }
          />
        </div>
      ) : (
        <div className={styles.list}>
          {notifications.map((notification) => {
            const Icon = kindIcon(notification.kind)
            const isUnread = !readKeys.has(notification.key)

            return (
              <article
                key={notification.key}
                className={`${styles.notification} ${isUnread ? styles.unread : ''}`}
                data-tone={notification.tone}
              >
                <span className={styles.icon}>
                  <Icon size={17} aria-hidden="true" />
                </span>

                <div className={styles.body}>
                  <div className={styles.top}>
                    <span className={styles.kind}>
                      {kindLabels[notification.kind]}
                      {isUnread ? <span className={styles.new}>Novo</span> : null}
                    </span>
                    <time dateTime={notification.createdAt}>
                      {dateFormatter.format(new Date(notification.createdAt))}
                    </time>
                  </div>
                  <h2>{notification.title}</h2>
                  <p>{notification.body}</p>
                  <Link href={notification.href} className={styles.action}>
                    Abrir <ArrowRight size={13} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </StudentShell>
  )
}
