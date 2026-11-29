import { Star } from 'lucide-react'
import { SectionHeader } from '@/components/patterns/section-header'
import { averageRating } from '@/lib/reviews'
import type { ProductReview } from '@/lib/reviews'
import styles from './course-reviews.module.css'

function Stars({ rating }: { rating: number }) {
  return (
    <span className={styles.stars} aria-label={`${rating} de 5 estrelas`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          size={14}
          fill={value <= rating ? 'currentColor' : 'none'}
          aria-hidden="true"
        />
      ))}
    </span>
  )
}

export function CourseReviews({ reviews }: { reviews: ProductReview[] }) {
  if (!reviews.length) return null

  const average = averageRating(reviews)
  const countLabel = reviews.length === 1 ? '1 avaliação' : `${reviews.length} avaliações`
  const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
    month: 'long',
    year: 'numeric',
  })

  return (
    <section className={styles.reviews} aria-label="Avaliações de alunos">
      <SectionHeader
        kicker="Avaliações"
        title="O que os alunos dizem"
        description="Relatos reais de quem já estuda com o Futuro Servidor."
        meta={<span>{countLabel}</span>}
      />

      <div className={styles.summary}>
        <strong className={styles.average}>{average.toFixed(1)}</strong>
        <div>
          <Stars rating={Math.round(average)} />
          <span className={styles.summaryText}>de 5 · {countLabel}</span>
        </div>
      </div>

      <div className={styles.grid}>
        {reviews.map((review) => (
          <figure key={review.id} className={styles.card}>
            <Stars rating={review.rating} />
            {review.title ? <h3 className={styles.cardTitle}>{review.title}</h3> : null}
            <blockquote className={styles.quote}>{review.body}</blockquote>
            <figcaption className={styles.author}>
              <strong>{review.authorName}</strong>
              <span>Aluno verificado · {dateFormatter.format(new Date(review.createdAt))}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}
