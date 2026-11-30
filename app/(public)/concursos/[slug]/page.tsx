import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CourseDetail } from '@/components/course-detail'
import { PublicHeader } from '@/components/public-header'
import { getOptionalUser } from '@/lib/auth/session'
import { brand } from '@/lib/brand'
import { getCatalogExamPage } from '@/lib/catalog'
import { getCourseFaq } from '@/lib/course-faq'
import { averageRating, getPublishedProductReviews } from '@/lib/reviews'

type ExamPageProps = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: ExamPageProps): Promise<Metadata> {
  const { slug } = await params
  const { exam } = await getCatalogExamPage(slug)

  if (!exam) {
    return {
      title: 'Concurso não encontrado',
      robots: { index: false, follow: false },
    }
  }

  const title = `${exam.title} — ${exam.role}`
  const pdfLabel = exam.pdfs > 0 ? ` e ${exam.pdfs} PDFs` : ''
  const description = `Preparatório completo para ${exam.title} (${exam.role}): ${exam.hours}h de vídeo${pdfLabel}. Remuneração de ${exam.salary}.`

  return {
    title,
    description,
    alternates: { canonical: `/concursos/${exam.slug}` },
    openGraph: {
      type: 'website',
      locale: 'pt_BR',
      siteName: brand.name,
      title,
      description,
      url: `/concursos/${exam.slug}`,
      images: [
        {
          url: '/brand/og.png',
          width: 1200,
          height: 630,
          alt: `${exam.title} — ${exam.role}`,
        },
      ],
    },
  }
}

export default async function ExamPage({ params }: ExamPageProps) {
  const { slug } = await params
  const [{ exam, related }, user] = await Promise.all([
    getCatalogExamPage(slug),
    getOptionalUser(),
  ])

  if (!exam) notFound()

  const baseUrl = brand.url.replace(/\/$/, '')
  const pdfLabel = exam.pdfs > 0 ? ` e ${exam.pdfs} PDFs` : ''
  const faq = getCourseFaq(exam)
  const reviews = await getPublishedProductReviews(exam.id)
  const reviewAverage = averageRating(reviews)

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${exam.title} — ${exam.role}`,
    description: `Preparatório completo para ${exam.title} (${exam.role}) com ${exam.hours}h de vídeo${pdfLabel}.`,
    image: [`${baseUrl}/brand/og.png`],
    url: `${baseUrl}/concursos/${exam.slug}`,
    brand: { '@type': 'Brand', name: brand.name },
    category: 'Curso preparatório para concurso público',
    ...(reviews.length
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: reviewAverage.toFixed(1),
            reviewCount: reviews.length,
          },
        }
      : {}),
    offers: {
      '@type': 'Offer',
      url: `${baseUrl}/concursos/${exam.slug}`,
      priceCurrency: 'BRL',
      price: (exam.priceCents / 100).toFixed(2),
      availability: 'https://schema.org/InStock',
    },
  }

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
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
        name: 'Concursos',
        item: `${baseUrl}/concursos`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: exam.title,
        item: `${baseUrl}/concursos/${exam.slug}`,
      },
    ],
  }

  return (
    <>
      <PublicHeader
        isAuthenticated={Boolean(user)}
        backHref="/concursos"
        backLabel="Voltar para concursos"
      />
      <CourseDetail exam={exam} related={related} reviews={reviews} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, '\\u003c') }}
      />
    </>
  )
}
