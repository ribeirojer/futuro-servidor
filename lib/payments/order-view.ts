import type { Database } from '@/lib/database.types'
import type { InternalOrderStatus } from '@/lib/payments/types'

export type OrderView = {
  id: string
  status: InternalOrderStatus
  total_cents: number
  pix_qr_code: string | null
  pix_copy_paste: string | null
  expires_at: string | null
  paid_at: string | null
  created_at: string
  items: Array<{ title: string; price_cents: number }>
  payments: Array<{ status: string; status_detail: string | null; method: string }>
}

export type OrderWithRelations = Database['public']['Tables']['orders']['Row'] & {
  order_items?: Database['public']['Tables']['order_items']['Row'][] | null
  payments?: Database['public']['Tables']['payments']['Row'][] | null
}

export function toOrderView(order: OrderWithRelations): OrderView {
  let status = order.status

  if (
    status === 'pending' &&
    order.expires_at &&
    new Date(order.expires_at).getTime() < Date.now()
  ) {
    status = 'expired'
  }

  return {
    id: order.id,
    status,
    total_cents: order.total_cents,
    pix_qr_code: order.pix_qr_code,
    pix_copy_paste: order.pix_copy_paste,
    expires_at: order.expires_at,
    paid_at: order.paid_at,
    created_at: order.created_at,
    items: (order.order_items ?? []).map(item => ({
      title: item.title_snapshot,
      price_cents: item.price_cents,
    })),
    payments: (order.payments ?? []).map(payment => ({
      status: payment.status,
      status_detail: payment.status_detail,
      method: payment.method,
    })),
  }
}
