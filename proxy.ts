import { NextResponse, type NextRequest } from 'next/server'
import { blogPosts } from '@/lib/blog'
import { updateSession } from '@/lib/supabase/proxy'

const blogSlugs = new Set(blogPosts.map((post) => post.slug))

export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith('/blog/')) {
    const slug = request.nextUrl.pathname.split('/')[2]

    if (slug && slug !== 'rss.xml' && !blogSlugs.has(slug)) {
      const notFoundUrl = request.nextUrl.clone()
      notFoundUrl.pathname = '/_not-found'
      return NextResponse.rewrite(notFoundUrl, { status: 404 })
    }
  }

  return updateSession(request)
}

export const config = {
  matcher: [
    '/app/:path*',
    '/admin/:path*',
    '/checkout/:path*',
    '/pedido/:path*',
    '/entrar',
    '/criar-conta',
    '/recuperar-senha',
    '/redefinir-senha',
    '/blog/:path*',
  ],
}
