'use client'

import { useActionState, useState } from 'react'
import { Star } from 'lucide-react'
import { submitProductReview } from '@/lib/reviews/actions'
import type { ReviewActionState } from '@/lib/reviews/actions'
import styles from './course-review-form.module.css'

export type ExistingProductReview = {
  rating: number
  title: string | null
  body: string
  status: 'pending' | 'published' | 'rejected'
}

export function CourseReviewForm({
  productId,
  productSlug,
  productTitle,
  courseId,
  initialReview,
}: {
  productId: string
  productSlug: string
  productTitle: string
  courseId: string
  initialReview: ExistingProductReview | null
}) {
  const [rating, setRating] = useState(initialReview?.rating ?? 0)
  const [body, setBody] = useState(initialReview?.body ?? '')
  const [state, formAction, pending] = useActionState<ReviewActionState, FormData>(
    submitProductReview,
    {}
  )

  const hasReview = Boolean(initialReview)
  const status = initialReview?.status

  return (
    <section className={styles.panel} aria-labelledby="avaliacao-title">
      <div className={styles.head}>
        <div>
          <span className={styles.kicker}>Sua opinião</span>
          <h2 id="avaliacao-title" className={styles.title}>
            {hasReview ? 'Sua avaliação' : `Avalie o preparatório de ${productTitle}`}
          </h2>
          <p className={styles.description}>
            {hasReview
              ? 'Você pode ajustar sua avaliação. Toda edição volta para moderação antes de aparecer no site.'
              : 'Conte o que funcionou para você. Avaliações reais ajudam outros concurseiros a escolher com mais clareza.'}
          </p>
        </div>
        {status === 'published' ? (
          <span className={`${styles.statusBadge} ${styles.published}`}>Publicada</span>
        ) : status === 'pending' ? (
          <span className={`${styles.statusBadge} ${styles.pending}`}>Em moderação</span>
        ) : status === 'rejected' ? (
          <span className={`${styles.statusBadge} ${styles.rejected}`}>Não publicada</span>
        ) : null}
      </div>

      {status === 'pending' ? (
        <p className={styles.statusText}>
          Sua avaliação está em moderação. Ela aparece no site depois de aprovada.
        </p>
      ) : null}

      {status === 'rejected' ? (
        <p className={styles.statusText}>
          A avaliação anterior não foi publicada. Ajuste o texto e envie novamente.
        </p>
      ) : null}

      {state.error ? (
        <p className={styles.error} role="alert">
          {state.error}
        </p>
      ) : null}

      {state.success ? (
        <p className={styles.success} role="status">
          {state.message}
        </p>
      ) : null}

      <form action={formAction} className={styles.form}>
        <input type="hidden" name="productId" value={productId} />
        <input type="hidden" name="productSlug" value={productSlug} />
        <input type="hidden" name="courseId" value={courseId} />

        <fieldset className={styles.ratingField}>
          <legend className={styles.label}>Sua nota</legend>
          <div className={styles.stars}>
            {[1, 2, 3, 4, 5].map((value) => (
              <label
                key={value}
                className={`${styles.starLabel} ${rating >= value ? styles.starActive : ''}`}
              >
                <input
                  type="radio"
                  name="rating"
                  value={value}
                  checked={rating === value}
                  onChange={() => setRating(value)}
                  className={styles.radio}
                  required={value === 1}
                />
                <Star
                  size={24}
                  fill={rating >= value ? 'currentColor' : 'none'}
                  aria-hidden="true"
                />
                <span className={styles.radioLabel}>{value} estrelas</span>
              </label>
            ))}
          </div>
        </fieldset>

        <label className={styles.field}>
          <span className={styles.label}>
            Título <span className={styles.optional}>Opcional</span>
          </span>
          <input
            className={styles.input}
            name="title"
            defaultValue={initialReview?.title ?? ''}
            maxLength={120}
            placeholder="Ex.: Direção clara para quem trabalha"
          />
        </label>

        <label className={styles.field}>
          <span className={styles.label}>Sua avaliação</span>
          <textarea
            className={styles.textarea}
            name="body"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            minLength={20}
            maxLength={2000}
            rows={5}
            required
            placeholder="O que ajudou na sua rotina de estudos? O que poderia ser melhor?"
          />
          <span className={styles.counter}>{body.length}/2000 caracteres</span>
        </label>

        <div className={styles.actions}>
          <button
            type="submit"
            className="ds-button ds-button--primary"
            disabled={pending}
          >
            {pending ? 'Enviando…' : hasReview ? 'Atualizar avaliação' : 'Enviar avaliação'}
          </button>
          <span className={styles.hint}>
            Sua avaliação passa por moderação antes de ser publicada.
          </span>
        </div>
      </form>
    </section>
  )
}
