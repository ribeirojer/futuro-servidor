import { NextResponse } from 'next/server'
import { toOrderView, type OrderWithRelations } from '@/lib/payments/order-view'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 })
  }

  const { data: order, error } = await supabase
    .from('orders')
    .select('*, order_items(*), payments(*)')
    .eq('id', id)
    .maybeSingle()

  if (error) {
    console.error('Erro ao consultar pedido:', error)
    return NextResponse.json({ error: 'Não foi possível consultar o pedido.' }, { status: 500 })
  }

  if (!order) {
    return NextResponse.json({ error: 'Pedido não encontrado.' }, { status: 404 })
  }

  return NextResponse.json(toOrderView(order as unknown as OrderWithRelations))
}
