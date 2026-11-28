import { PlaceholderPage } from '@/components/placeholder-page'

export default async function ExamPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params

  return (
    <PlaceholderPage
      eyebrow="CATÁLOGO · ETAPA 1"
      title="Página do concurso"
      description={`A página de "${slug}" vai reunir currículo, preço, benefícios e SEO. Por enquanto, o protótipo completo segue disponível na home.`}
    />
  )
}
