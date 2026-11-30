import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, MessageSquareQuote, Star } from 'lucide-react'
import { PageHeader } from '@/components/patterns/page-header'
import { SectionHeader } from '@/components/patterns/section-header'
import { EmptyState } from '@/components/patterns/state-panel'
import { PublicHeader } from '@/components/public-header'
import { getOptionalUser } from '@/lib/auth/session'
import { brand } from '@/lib/brand'
import { averageRating, getPublishedSiteReviews } from '@/lib/reviews'
import styles from './depoimentos.module.css'

export const metadata: Metadata = {
  title: 'Depoimentos',
  description:
    'Relatos reais de alunos do Futuro Servidor. Avaliações enviadas por quem tem acesso aos preparatórios e aprovadas pela moderação.',
  alternates: { canonical: '/depoimentos' },
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName: brand.name,
    title: 'Depoimentos — Futuro Servidor',
    description:
      'Histórias reais de alunos que estão estudando com o Futuro Servidor.',
    url: '/depoimentos',
    images: [
      {
        url: '/brand/og.png',
        width: 1200,
        height: 630,
        alt: 'Depoimentos — Futuro Servidor',
      },
    ],
  },
}

const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  month: 'long',
  year: 'numeric',
  timeZone: 'America/Sao_Paulo',
})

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

export default async function TestimonialsPage() {
  const [reviews, user] = await Promise.all([getPublishedSiteReviews(), getOptionalUser()])
  const average = averageRating(reviews)
  const baseUrl = brand.url.replace(/\/$/, '')
  const startHref = user ? '/app' : '/catalogo'
  const startLabel = user ? 'Ir para meus cursos' : 'Quero começar'

  const pageJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Depoimentos — Futuro Servidor',
    description:
      'Relatos reais de alunos do Futuro Servidor, enviados por quem tem acesso aos preparatórios e aprovados pela moderação.',
    url: `${baseUrl}/depoimentos`,
    ...(reviews.length
      ? {
          mainEntity: {
            '@type': 'ItemList',
            numberOfItems: reviews.length,
            itemListElement: reviews.map((review, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              item: {
                '@type': 'Review',
                itemReviewed: {
                  '@type': 'Product',
                  name: review.productTitle,
                },
                reviewRating: {
                  '@type': 'Rating',
                  ratingValue: review.rating,
                  bestRating: 5,
                  worstRating: 1,
                },
                author: {
                  '@type': 'Person',
                  name: review.authorName,
                },
                reviewBody: review.body,
              },
            })),
          },
        }
      : {}),
  }

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Início',
        item: `${baseUrl}/`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Depoimentos',
        item: `${baseUrl}/depoimentos`,
      },
    ],
  }

  return (
    <div className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pageJsonLd).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, '\\u003c') }}
      />
      <PublicHeader isAuthenticated={Boolean(user)} backHref="/" backLabel="Voltar para a home" />

      <main className={styles.content}>
        <PageHeader
          kicker="Depoimentos"
          title="Histórias de quem está estudando."
          description="Relatos reais de alunos que escolheram o Futuro Servidor. Cada depoimento nasce de uma avaliação enviada dentro do curso e passa por moderação."
          meta={
            <span>
              {reviews.length === 0
                ? 'Primeiros relatos em construção'
                : `${reviews.length} ${reviews.length === 1 ? 'depoimento publicado' : 'depoimentos publicados'}`}
            </span>
          }
          actions={
            <Link href="/como-produzimos" className="ds-button ds-button--secondary">
              Como produzimos
            </Link>
          }
        />

        {reviews.length === 0 ? (
          <section className={styles.emptySection} aria-label="Depoimentos em construção">
            <EmptyState
              icon={<MessageSquareQuote size={20} aria-hidden="true" />}
              title="As primeiras histórias estão sendo construídas."
              description="Ainda não há depoimentos publicados. Quem estuda com acesso ativo pode enviar a própria avaliação na página do curso; cada relato é moderado antes de aparecer aqui."
              action={
                <Link href={startHref} className="ds-button ds-button--primary ds-button--sm">
                  {startLabel} <ArrowRight size={14} aria-hidden="true" />
                </Link>
              }
            />
          </section>
        ) : (
          <section className={styles.reviewsSection} aria-label="Depoimentos publicados">
            <SectionHeader
              kicker="Relatos reais"
              title="O que os alunos contam."
              description="Avaliações de alunos com acesso ativo aos preparatórios."
              meta={
                <span>
                  {reviews.length} {reviews.length === 1 ? 'relato' : 'relatos'}
                </span>
              }
            />

            <div className={styles.summary}>
              <strong className={styles.average}>{average.toFixed(1)}</strong>
              <div>
                <Stars rating={Math.round(average)} />
                <span className={styles.summaryText}>
                  de 5 · {reviews.length} {reviews.length === 1 ? 'avaliação' : 'avaliações'}
                </span>
              </div>
            </div>

            <div className={styles.grid}>
              {reviews.map((review) => (
                <figure key={review.id} className={styles.card}>
                  <div className={styles.cardTop}>
                    <Stars rating={review.rating} />
                    {review.productSlug ? (
                      <Link href={`/concursos/${review.productSlug}`} className={styles.product}>
                        {review.productTitle}
                      </Link>
                    ) : (
                      <span className={styles.product}>{review.productTitle}</span>
                    )}
                  </div>
                  {review.title ? <h3 className={styles.cardTitle}>{review.title}</h3> : null}
                  <blockquote className={styles.quote}>{review.body}</blockquote>
                  <figcaption className={styles.author}>
                    <strong>{review.authorName}</strong>
                    <span>
                      Aluno verificado · {dateFormatter.format(new Date(review.createdAt))}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        <section className={styles.participate} aria-labelledby="participate-title">
          <SectionHeader
            kicker="Sua vez"
            title={
              reviews.length
                ? 'Sua história pode ser a próxima.'
                : 'Como sua história pode aparecer aqui.'
            }
            description="Não publicamos depoimentos inventados. Todo relato vem de um aluno com acesso ativo e passa por moderação."
          />

          <ol className={styles.steps}>
            <li>
              <span className={styles.stepNumber} aria-hidden="true">
                01
              </span>
              <h3>Escolha seu preparatório</h3>
              <p>Encontre o concurso que faz sentido para a sua próxima etapa.</p>
            </li>
            <li>
              <span className={styles.stepNumber} aria-hidden="true">
                02
              </span>
              <h3>Estude com acesso ativo</h3>
              <p>Use as aulas, os materiais e o progresso para organizar sua rotina.</p>
            </li>
            <li>
              <span className={styles.stepNumber} aria-hidden="true">
                03
              </span>
              <h3>Envie sua avaliação</h3>
              <p>Na página do curso, conte o que funcionou. A equipe modera antes de publicar.</p>
            </li>
          </ol>

          {reviews.length > 0 ? (
            <div className={styles.participateActions}>
              <Link href={startHref} className="ds-button ds-button--primary">
                {startLabel} <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <Link href="/catalogo" className="ds-button ds-button--secondary">
                Ver preparatórios
              </Link>
            </div>
          ) : null}
        </section>

        <footer className={styles.footer}>
          <span>
            {brand.name} · {brand.descriptor}
          </span>
          <span>
            <Link href="/sobre">Sobre</Link> · <Link href="/como-produzimos">Como produzimos</Link>{' '}
            · <Link href="/blog">Blog</Link> · <Link href="/faq">FAQ</Link> ·{' '}
            <Link href="/contato">Contato</Link>
          </span>
        </footer>
      </main>
    </div>
  )
}
