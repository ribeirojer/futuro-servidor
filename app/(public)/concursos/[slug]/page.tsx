import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CourseDetail } from '@/components/course-detail'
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
  const { exam, related } = await getCatalogExamPage(slug)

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
    sku: exam.id,
    inLanguage: 'pt-BR',
    brand: { '@type': 'Brand', name: brand.name },
    category: 'Curso preparatório para concurso público',
    ...(reviews.length
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: reviewAverage.toFixed(1),
            reviewCount: reviews.length,
          },
          review: reviews.map((review) => ({
            '@type': 'Review',
            ...(review.title ? { name: review.title } : {}),
            reviewBody: review.body,
            datePublished: review.createdAt,
            author: {
              '@type': 'Person',
              name: review.authorName,
            },
            reviewRating: {
              '@type': 'Rating',
              ratingValue: review.rating,
              bestRating: 5,
              worstRating: 1,
            },
          })),
        }
      : {}),
    offers: {
      '@type': 'Offer',
      url: `${baseUrl}/concursos/${exam.slug}`,
      priceCurrency: 'BRL',
      price: (exam.priceCents / 100).toFixed(2),
      availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: {
        '@type': 'Organization',
        name: brand.name,
        url: baseUrl,
      },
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

  const courseJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: `Preparatório ${exam.title} — ${exam.role}`,
    description: `Preparatório para ${exam.title} (${exam.role}) com ${exam.hours}h de vídeo${pdfLabel}.`,
    url: `${baseUrl}/concursos/${exam.slug}`,
    inLanguage: 'pt-BR',
    educationalLevel: 'Concurso público',
    teaches: exam.subjects,
    provider: {
      '@id': `${baseUrl}/#organization`,
    },
    hasCourseInstance: [
      {
        '@type': 'CourseInstance',
        courseMode: 'online',
        courseWorkload: `PT${exam.hours}H`,
        location: {
          '@type': 'VirtualLocation',
          url: `${baseUrl}/concursos/${exam.slug}`,
        },
      },
    ],
    offers: {
      '@type': 'Offer',
      priceCurrency: 'BRL',
      price: (exam.priceCents / 100).toFixed(2),
      availability: 'https://schema.org/InStock',
      url: `${baseUrl}/concursos/${exam.slug}`,
    },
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
      <CourseDetail exam={exam} related={related} reviews={reviews} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(courseJsonLd).replace(/</g, '\\u003c') }}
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
