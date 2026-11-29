import type { Metadata } from 'next'
import { CatalogRoute } from '@/components/catalog-route'

export const metadata: Metadata = {
  title: 'Preparatórios',
  description:
    'Escolha o preparatório para o seu concurso público: aulas em vídeo, materiais objetivos e um plano de estudos do edital à posse.',
  alternates: { canonical: '/catalogo' },
}

export default function CatalogoPage() {
  return <CatalogRoute />
}
