import { blogPosts } from '@/lib/blog'
import { brand } from '@/lib/brand'

export const dynamic = 'force-static'
export const revalidate = 3600

const baseUrl = brand.url.replace(/\/$/, '')

function escapeXml(value: string) {
  return value.replace(/[<>&'"]/g, (character) => {
    switch (character) {
      case '<':
        return '&lt;'
      case '>':
        return '&gt;'
      case '&':
        return '&amp;'
      case "'":
        return '&apos;'
      case '"':
        return '&quot;'
      default:
        return character
    }
  })
}

export function GET() {
  const latestPost = blogPosts.length
    ? blogPosts.reduce(
        (latest, post) =>
          new Date(post.publishedAt).getTime() > new Date(latest.publishedAt).getTime()
            ? post
            : latest,
        blogPosts[0]
      )
    : null

  const items = blogPosts
    .map((post) => {
      const url = `${baseUrl}/blog/${post.slug}`

      return `
    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <description>${escapeXml(post.excerpt)}</description>
      <pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate>
      <category>${escapeXml(post.category)}</category>
      <dc:creator>${escapeXml(post.author)}</dc:creator>
    </item>`
    })
    .join('')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>Conhecimento — ${escapeXml(brand.name)}</title>
    <link>${escapeXml(`${baseUrl}/blog`)}</link>
    <description>${escapeXml(
      'Guias, análises e ferramentas para transformar a preparação para concursos em um plano concreto.'
    )}</description>
    <language>pt-BR</language>
    <lastBuildDate>${
      latestPost ? new Date(latestPost.publishedAt).toUTCString() : new Date().toUTCString()
    }</lastBuildDate>${items}
  </channel>
</rss>`

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  })
}
