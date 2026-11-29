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

export function averageRating(reviews: ProductReview[]) {
  if (!reviews.length) return 0
  return reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
}
