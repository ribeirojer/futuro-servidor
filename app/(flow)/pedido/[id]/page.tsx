import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { OrderStatus } from '@/components/checkout/order-status'
import {
  toOrderView,
  type OrderWithRelations,
} from '@/lib/payments/order-view'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'Acompanhar pedido',
  robots: { index: false, follow: false },
}

export default async function OrderPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect(`/entrar?next=${encodeURIComponent(`/pedido/${id}`)}`)
  }

  const { data: order } = await supabase
    .from('orders')
    .select('*, order_items(*), payments(*)')
    .eq('id', id)
    .maybeSingle()

  if (!order) {
    notFound()
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle()

  const isAdmin = profile?.role === 'admin'

  return (
    <OrderStatus
      initialOrder={toOrderView(order as unknown as OrderWithRelations)}
      backHref={isAdmin ? '/admin/pedidos' : '/catalogo'}
      backLabel={isAdmin ? 'Voltar para pedidos' : 'Voltar ao catálogo'}
    />
  )
}
