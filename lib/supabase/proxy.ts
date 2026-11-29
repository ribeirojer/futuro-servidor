import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import type { Database } from '@/lib/database.types'
import { safeNext } from '@/lib/auth/next'

const protectedPrefixes = ['/app', '/admin', '/checkout', '/pedido']
const authPages = ['/entrar', '/criar-conta', '/recuperar-senha']

function copyCookies(from: NextResponse, to: NextResponse) {
  from.cookies.getAll().forEach(cookie => {
    to.cookies.set(cookie)
  })
}

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request })

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options)
          })
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { pathname, search } = request.nextUrl
  const isProtected = protectedPrefixes.some(prefix => pathname.startsWith(prefix))
  const isAuthPage = authPages.includes(pathname)

  if (!user && isProtected) {
    const url = request.nextUrl.clone()
    url.pathname = '/entrar'
    url.search = ''
    url.searchParams.set('next', `${pathname}${search}`)
    const redirect = NextResponse.redirect(url)
    copyCookies(response, redirect)
    return redirect
  }

  if (user && isAuthPage) {
    const next = safeNext(request.nextUrl.searchParams.get('next'))
    const redirect = NextResponse.redirect(new URL(next, request.url))
    copyCookies(response, redirect)
    return redirect
  }

  return response
}
