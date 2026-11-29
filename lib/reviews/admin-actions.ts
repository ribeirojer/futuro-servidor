'use server'

import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/lib/auth/admin'

const allowedStatuses = ['pending', 'published', 'rejected'] as const

export async function moderateProductReview(formData: FormData) {
  const { user, supabase } = await requireAdmin('/admin/avaliacoes')
  const reviewId = String(formData.get('reviewId') ?? '').trim()
  const status = String(formData.get('status') ?? '').trim()

  if (!reviewId || !allowedStatuses.includes(status as (typeof allowedStatuses)[number])) {
    return
  }

  const { data: review } = await supabase
    .from('product_reviews')
    .update({
      status,
      moderated_at: new Date().toISOString(),
      moderated_by: user.id,
    })
    .eq('id', reviewId)
    .select('product_id, products(slug)')
    .maybeSingle()

  revalidatePath('/admin/avaliacoes')

  const product = review?.products
    ? Array.isArray(review.products)
      ? review.products[0]
      : review.products
    : null

  if (product?.slug) {
    revalidatePath(`/concursos/${product.slug}`)
  }
}
