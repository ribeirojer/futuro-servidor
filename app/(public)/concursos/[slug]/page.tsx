import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CourseDetail } from '@/components/course-detail'
import { PublicHeader } from '@/components/public-header'
import { getOptionalUser } from '@/lib/auth/session'
import { brand } from '@/lib/brand'
import { getCatalogExam } from '@/lib/catalog'

type ExamPageProps = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: ExamPageProps): Promise<Metadata> {
  const { slug } = await params
  const exam = await getCatalogExam(slug)

  if (!exam) {
    return {
      title: 'Concurso não encontrado',
      robots: { index: false, follow: false },
    }
  }

  const title = `${exam.title} — ${exam.role}`
  const description = `Preparatório completo para ${exam.title} (${exam.role}): ${exam.hours}h de vídeo, ${exam.pdfs} PDFs e ${exam.mocks} simulados. Remuneração de ${exam.salary}.`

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
  const [exam, user] = await Promise.all([getCatalogExam(slug), getOptionalUser()])

  if (!exam) notFound()

  const baseUrl = brand.url.replace(/\/$/, '')

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${exam.title} — ${exam.role}`,
    description: `Preparatório completo para ${exam.title} (${exam.role}) com ${exam.hours}h de vídeo, ${exam.pdfs} PDFs e ${exam.mocks} simulados.`,
    image: [`${baseUrl}/brand/og.png`],
    url: `${baseUrl}/concursos/${exam.slug}`,
    brand: { '@type': 'Brand', name: brand.name },
    category: 'Curso preparatório para concurso público',
    offers: {
      '@type': 'Offer',
      url: `${baseUrl}/concursos/${exam.slug}`,
      priceCurrency: 'BRL',
      price: (exam.priceCents / 100).toFixed(2),
      availability: 'https://schema.org/InStock',
    },
  }

  return (
    <>
      <PublicHeader
        isAuthenticated={Boolean(user)}
        backHref="/catalogo"
        backLabel="Voltar ao catálogo"
      />
      <CourseDetail exam={exam} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd).replace(/</g, '\\u003c') }}
      />
    </>
  )
}
