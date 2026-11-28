import { PlaceholderPage } from '@/components/placeholder-page'

export default async function LessonPage({
  params,
}: {
  params: Promise<{ slug: string; lessonId: string }>
}) {
  const { slug, lessonId } = await params

  return (
    <PlaceholderPage
      eyebrow="AULA · ETAPA 3"
      title="Player da aula"
      description={`A aula ${lessonId} do curso "${slug}" usará Cloudflare Stream com token assinado, progresso e retomada.`}
    />
  )
}
