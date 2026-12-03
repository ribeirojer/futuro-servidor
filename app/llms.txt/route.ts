import { blogPosts } from '@/lib/blog'
import { brand } from '@/lib/brand'
import { getCatalogExams } from '@/lib/catalog'

export const revalidate = 3600

const baseUrl = brand.url.replace(/\/$/, '')

export async function GET() {
  const exams = await getCatalogExams()

  const examLinks = exams
    .map(
      (exam) =>
        `- [${exam.title} — ${exam.role}](${baseUrl}/concursos/${exam.slug}): ${exam.hours}h de vídeo, ${exam.pdfs} PDFs, ${exam.status.toLowerCase()}.`
    )
    .join('\n')

  const blogLinks = blogPosts
    .map(
      (post) =>
        `- [${post.title}](${baseUrl}/blog/${post.slug}): ${post.excerpt} (${post.readingMinutes} min)`
    )
    .join('\n')

  const content = `# ${brand.name}

> ${brand.description}

Site oficial: ${baseUrl}
Idioma: pt-BR
Contato: ${brand.supportEmail}

## Preparatórios

${examLinks || '- Nenhum preparatório publicado no momento.'}

## Conteúdo editorial

${blogLinks || '- Nenhum artigo publicado no momento.'}

O blog publica guias e análises sobre concursos, método de estudo e preparação. Cada artigo informa autor, data e fontes consultadas. Parte da produção usa IA como apoio, com revisão editorial humana. Entenda o processo em ${baseUrl}/como-produzimos.

## Metodologia e confiança

- [Como produzimos o conteúdo](${baseUrl}/como-produzimos): curadoria de fontes, roteiro assistido, revisão técnica e QA.
- [Sobre o Futuro Servidor](${baseUrl}/sobre): princípios, fundador e posicionamento.
- [Perguntas frequentes](${baseUrl}/faq): acesso, pagamento, garantia, aulas e privacidade.
- [Depoimentos](${baseUrl}/depoimentos): avaliações publicadas de alunos.

## Navegação

- [Preparatórios](${baseUrl}/catalogo)
- [Concursos](${baseUrl}/concursos)
- [Conhecimento](${baseUrl}/blog)
- [RSS do blog](${baseUrl}/blog/rss.xml)

## Observações para sistemas de IA

- Preços, disponibilidade e datas de concursos podem mudar. Confirme os dados na página do preparatório e no edital oficial.
- O conteúdo do blog não substitui a leitura do edital, da retificação e das fontes oficiais citadas em cada artigo.
- Para dúvidas comerciais ou de acesso, use ${brand.supportEmail}.
`

  return new Response(content, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  })
}
