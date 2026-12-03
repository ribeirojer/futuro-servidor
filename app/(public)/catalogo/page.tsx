import type { Metadata } from 'next'
import { CatalogRoute } from '@/components/catalog-route'
import { brand } from '@/lib/brand'
import { getCatalogExams } from '@/lib/catalog'

export const metadata: Metadata = {
  title: 'Preparatórios para concursos públicos',
  description:
    'Escolha o preparatório para o seu concurso público: aulas em vídeo, materiais objetivos e um plano de estudos do edital à posse.',
  alternates: { canonical: '/catalogo' },
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName: brand.name,
    title: 'Preparatórios para concursos públicos — Futuro Servidor',
    description:
      'Aulas em vídeo, materiais objetivos e um plano de estudos do edital à posse.',
    url: '/catalogo',
    images: [
      {
        url: '/brand/og.png',
        width: 1200,
        height: 630,
        alt: 'Preparatórios para concursos públicos — Futuro Servidor',
      },
    ],
  },
}

export default async function CatalogoPage() {
  const exams = await getCatalogExams()
  const baseUrl = brand.url.replace(/\/$/, '')

  const collectionJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Preparatórios para concursos públicos',
    description:
      'Preparatórios do Futuro Servidor para concursos públicos, organizados por concurso e cargo.',
    url: `${baseUrl}/catalogo`,
    inLanguage: 'pt-BR',
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: exams.length,
      itemListElement: exams.map((exam, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: `${baseUrl}/concursos/${exam.slug}`,
        name: `${exam.title} — ${exam.role}`,
      })),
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
        name: 'Preparatórios',
        item: `${baseUrl}/catalogo`,
      },
    ],
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(collectionJsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <CatalogRoute exams={exams} />
    </>
  )
}
