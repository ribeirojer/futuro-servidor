import 'server-only'

import { createPublicClient } from '@/lib/supabase/public'

export type ProductReview = {
  id: string
  rating: number
  title: string | null
  body: string
  authorName: string
  createdAt: string
}

export type SiteReview = ProductReview & {
  productTitle: string
  productSlug: string | null
}

function first<T>(value: T | T[] | null): T | null {
  if (!value) return null
  return Array.isArray(value) ? (value[0] ?? null) : value
}

export async function getPublishedProductReviews(productId: string): Promise<ProductReview[]> {
  const supabase = createPublicClient()
  const { data, error } = await supabase
    .from('product_reviews')
    .select('id, rating, title, body, author_name, created_at')
    .eq('product_id', productId)
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .limit(12)

  if (error) {
    console.error('Falha ao carregar avaliações publicadas:', error)
    return []
  }

  return (data ?? []).map((review) => ({
    id: review.id,
    rating: review.rating,
    title: review.title,
    body: review.body,
    authorName: review.author_name,
    createdAt: review.created_at,
  }))
}

export async function getPublishedSiteReviews(limit = 24): Promise<SiteReview[]> {
  const supabase = createPublicClient()
  const { data, error } = await supabase
    .from('product_reviews')
    .select(
      'id, rating, title, body, author_name, created_at, products ( title, slug )'
    )
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .limit(limit)

  if (error) {
    console.error('Falha ao carregar depoimentos publicados:', error)
    return []
  }

  return (data ?? []).map((review) => {
    const product = first(review.products)

    return {
      id: review.id,
      rating: review.rating,
      title: review.title,
      body: review.body,
      authorName: review.author_name,
      createdAt: review.created_at,
      productTitle: product?.title ?? 'Preparatório',
      productSlug: product?.slug ?? null,
    }
  })
}

export function averageRating(reviews: ProductReview[]) {
  if (!reviews.length) return 0
  return reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
}
