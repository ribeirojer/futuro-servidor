import type { MetadataRoute } from 'next'
import { brand } from '@/lib/brand'

const baseUrl = brand.url.replace(/\/$/, '')

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/app',
        '/admin',
        '/api',
        '/auth',
        '/checkout',
        '/pedido',
        '/design-system',
      ],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  }
}
