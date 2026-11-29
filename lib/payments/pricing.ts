import 'server-only'

import type { SupabaseClient } from '@supabase/supabase-js'
import type { CatalogExam } from '@/lib/catalog-types'
import type { Database } from '@/lib/database.types'
import type { PaymentMethod, PaymentQuote } from '@/lib/payments/types'

export class CouponError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'CouponError'
  }
}

export function getBaseCents(
  product: Pick<CatalogExam, 'priceCents' | 'compareAtCents'>,
  method: PaymentMethod
) {
  return method === 'pix' ? product.priceCents : product.compareAtCents
}

export function normalizeCouponCode(value: string | null | undefined) {
  return value?.trim().toUpperCase() || null
}

export async function quoteOrder(
  admin: SupabaseClient<Database>,
  product: CatalogExam,
  method: PaymentMethod,
  couponCode?: string | null
): Promise<PaymentQuote> {
  const subtotal = getBaseCents(product, method)
  const code = normalizeCouponCode(couponCode)

  if (!code) {
    return { subtotal, discount: 0, total: subtotal, coupon: null }
  }

  const { data: coupon, error } = await admin
    .from('coupons')
    .select('*')
    .eq('code', code)
    .eq('is_active', true)
    .maybeSingle()

  if (error) throw error
  if (!coupon) throw new CouponError('Cupom não encontrado ou inativo.')

  const now = Date.now()
  if (new Date(coupon.valid_from).getTime() > now) {
    throw new CouponError('Este cupom ainda não está válido.')
  }
  if (coupon.valid_until && new Date(coupon.valid_until).getTime() <= now) {
    throw new CouponError('Este cupom expirou.')
  }
  if (coupon.max_redemptions !== null && coupon.redemptions >= coupon.max_redemptions) {
    throw new CouponError('Este cupom atingiu o limite de usos.')
  }
  if (subtotal < coupon.min_total_cents) {
    throw new CouponError('O valor do pedido não atende ao mínimo deste cupom.')
  }

  const discount = Math.round((subtotal * coupon.value) / 100)

  return {
    subtotal,
    discount,
    total: subtotal - discount,
    coupon: {
      id: coupon.id,
      code: coupon.code,
      value: coupon.value,
    },
  }
}
