import type { Metadata } from 'next'
import { Star } from 'lucide-react'
import { requireAdmin } from '@/lib/auth/admin'
import { moderateProductReview } from '@/lib/reviews/admin-actions'
import styles from '@/components/admin/admin.module.css'

export const metadata: Metadata = {
  title: 'Avaliações',
}

type ReviewRow = {
  id: string
  rating: number
  title: string | null
  body: string
  author_name: string
  status: 'pending' | 'published' | 'rejected'
  created_at: string
  products: { title: string; slug: string } | Array<{ title: string; slug: string }> | null
}

const statusLabels: Record<ReviewRow['status'], string> = {
  pending: 'Pendente',
  published: 'Publicada',
  rejected: 'Rejeitada',
}

function first<T>(value: T | T[] | null): T | null {
  if (!value) return null
  return Array.isArray(value) ? (value[0] ?? null) : value
}

export default async function AdminReviewsPage() {
  const { supabase } = await requireAdmin('/admin/avaliacoes')
  const { data } = await supabase
    .from('product_reviews')
    .select('id, rating, title, body, author_name, status, created_at, products(title, slug)')
    .order('created_at', { ascending: false })
    .limit(100)

  const reviews = (data ?? []) as ReviewRow[]
  const ordered = [...reviews].sort((a, b) => {
    const priority: Record<ReviewRow['status'], number> = {
      pending: 0,
      published: 1,
      rejected: 2,
    }
    return priority[a.status] - priority[b.status]
  })
  const pending = reviews.filter((review) => review.status === 'pending').length
  const published = reviews.filter((review) => review.status === 'published').length

  return (
    <>
      <header className={styles.pageHead}>
        <div>
          <span className={styles.eyebrow}>COMUNIDADE</span>
          <h1 className={styles.title}>Avaliações</h1>
          <p className={styles.description}>
            Leia, aprove ou rejeite avaliações de alunos com acesso ativo ao preparatório.
            Só avaliações publicadas aparecem no site.
          </p>
        </div>
      </header>

      <section className={styles.reviewStats} aria-label="Resumo das avaliações">
        <div className={styles.reviewStat}>
          <strong>{pending}</strong>
          <span>Pendentes</span>
        </div>
        <div className={styles.reviewStat}>
          <strong>{published}</strong>
          <span>Publicadas</span>
        </div>
        <div className={styles.reviewStat}>
          <strong>{reviews.length}</strong>
          <span>Total recebido</span>
        </div>
      </section>

      {ordered.length === 0 ? (
        <section className={styles.panel}>
          <div className={styles.emptyState}>
            <h2 className={styles.emptyTitle}>Nenhuma avaliação recebida ainda.</h2>
            <p className={styles.emptyText}>
              Quando um aluno com acesso ao preparatório enviar uma avaliação, ela aparece
              aqui para moderação.
            </p>
          </div>
        </section>
      ) : (
        <div className={styles.reviewList}>
          {ordered.map((review) => {
            const product = first(review.products)
            const date = new Intl.DateTimeFormat('pt-BR', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            }).format(new Date(review.created_at))

            return (
              <article key={review.id} className={styles.reviewCard}>
                <div className={styles.reviewTop}>
                  <div>
                    <strong className={styles.reviewProduct}>
                      {product?.title ?? 'Produto não encontrado'}
                    </strong>
                    <span className={styles.reviewMeta}>
                      {review.author_name} · {date}
                    </span>
                  </div>
                  <span className={styles.reviewStatus} data-status={review.status}>
                    {statusLabels[review.status]}
                  </span>
                </div>

                <div className={styles.reviewRating} aria-label={`${review.rating} de 5 estrelas`}>
                  {[1, 2, 3, 4, 5].map((value) => (
                    <Star
                      key={value}
                      size={14}
                      fill={value <= review.rating ? 'currentColor' : 'none'}
                      aria-hidden="true"
                    />
                  ))}
                  <span>{review.rating}/5</span>
                </div>

                {review.title ? <h2 className={styles.reviewTitle}>{review.title}</h2> : null}
                <p className={styles.reviewBody}>{review.body}</p>

                <form action={moderateProductReview} className={styles.reviewActions}>
                  <input type="hidden" name="reviewId" value={review.id} />
                  {review.status !== 'published' ? (
                    <button
                      type="submit"
                      name="status"
                      value="published"
                      className={styles.reviewPrimary}
                    >
                      Publicar
                    </button>
                  ) : null}
                  {review.status !== 'rejected' ? (
                    <button
                      type="submit"
                      name="status"
                      value="rejected"
                      className={styles.reviewSecondary}
                    >
                      Rejeitar
                    </button>
                  ) : null}
                  {review.status !== 'pending' ? (
                    <button
                      type="submit"
                      name="status"
                      value="pending"
                      className={styles.reviewGhost}
                    >
                      Voltar para pendente
                    </button>
                  ) : null}
                </form>
              </article>
            )
          })}
        </div>
      )}
    </>
  )
}
