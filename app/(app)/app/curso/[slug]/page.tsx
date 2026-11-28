import { PlaceholderPage } from '@/components/placeholder-page'

export default async function CoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params

  return (
    <PlaceholderPage
      eyebrow="CURSO · ETAPA 3"
      title="Curso"
      description={`O curso "${slug}" terá módulos, aulas, materiais e percentual de conclusão.`}
    />
  )
}
