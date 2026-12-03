import type { MetadataRoute } from 'next'
import { blogPosts } from '@/lib/blog'
import { brand } from '@/lib/brand'
import { getCatalogExams } from '@/lib/catalog'

const baseUrl = brand.url.replace(/\/$/, '')

// Data estável para páginas institucionais. Atualize quando o conteúdo mudar.
const institutionalUpdatedAt = new Date('2026-11-29T12:00:00-03:00')

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const exams = await getCatalogExams()
  const latestExamUpdate = exams.reduce((latest, exam) => {
    const value = exam.updatedAt ? new Date(exam.updatedAt).getTime() : 0
    return Math.max(latest, value)
  }, 0)
  const latestBlogUpdate = blogPosts.reduce(
    (latest, post) => Math.max(latest, new Date(post.publishedAt).getTime()),
    0
  )
  const latestContentUpdate = new Date(
    Math.max(
      institutionalUpdatedAt.getTime(),
      latestExamUpdate,
      latestBlogUpdate
    )
  )

  return [
    {
      url: `${baseUrl}/`,
      lastModified: latestContentUpdate,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${baseUrl}/catalogo`,
      lastModified: latestContentUpdate,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/concursos`,
      lastModified: latestContentUpdate,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    ...exams.map((exam) => ({
      url: `${baseUrl}/concursos/${exam.slug}`,
      lastModified: exam.updatedAt ? new Date(exam.updatedAt) : institutionalUpdatedAt,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
    {
      url: `${baseUrl}/blog`,
      lastModified: latestBlogUpdate ? new Date(latestBlogUpdate) : institutionalUpdatedAt,
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    ...blogPosts.map((post) => ({
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: new Date(post.publishedAt),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
    {
      url: `${baseUrl}/como-produzimos`,
      lastModified: institutionalUpdatedAt,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/depoimentos`,
      lastModified: institutionalUpdatedAt,
      changeFrequency: 'weekly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/sobre`,
      lastModified: institutionalUpdatedAt,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/faq`,
      lastModified: institutionalUpdatedAt,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/checklist-edital`,
      lastModified: institutionalUpdatedAt,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/ajuda`,
      lastModified: institutionalUpdatedAt,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/contato`,
      lastModified: institutionalUpdatedAt,
      changeFrequency: 'yearly',
      priority: 0.4,
    },
    {
      url: `${baseUrl}/termos`,
      lastModified: institutionalUpdatedAt,
      changeFrequency: 'yearly',
      priority: 0.2,
    },
    {
      url: `${baseUrl}/privacidade`,
      lastModified: institutionalUpdatedAt,
      changeFrequency: 'yearly',
      priority: 0.2,
    },
  ]
}
