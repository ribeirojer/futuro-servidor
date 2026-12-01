import type { Metadata } from 'next'
import { CatalogRoute } from '@/components/catalog-route'
import { getCatalogExams } from '@/lib/catalog'

export const metadata: Metadata = {
  title: 'Preparatórios',
  description:
    'Escolha o preparatório para o seu concurso público: aulas em vídeo, materiais objetivos e um plano de estudos do edital à posse.',
  alternates: { canonical: '/catalogo' },
}

export default async function CatalogoPage() {
  const exams = await getCatalogExams()

  return <CatalogRoute exams={exams} />
}
