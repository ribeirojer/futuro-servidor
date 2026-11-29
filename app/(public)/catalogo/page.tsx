import type { Metadata } from 'next'
import { CatalogRoute } from '@/components/catalog-route'
import { getOptionalUser } from '@/lib/auth/session'
import { getCatalogExams } from '@/lib/catalog'

export const metadata: Metadata = {
  title: 'Preparatórios',
  description:
    'Escolha o preparatório para o seu concurso público: aulas em vídeo, materiais objetivos e um plano de estudos do edital à posse.',
  alternates: { canonical: '/catalogo' },
}

export default async function CatalogoPage() {
  const [exams, user] = await Promise.all([getCatalogExams(), getOptionalUser()])

  return <CatalogRoute exams={exams} isAuthenticated={Boolean(user)} />
}
