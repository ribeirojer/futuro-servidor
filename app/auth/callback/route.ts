import { NextResponse } from 'next/server'
import { safeNext } from '@/lib/auth/next'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = safeNext(searchParams.get('next'))

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error) {
      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  const loginUrl = new URL('/entrar', origin)
  loginUrl.searchParams.set('error', 'auth')
  loginUrl.searchParams.set('next', next)
  return NextResponse.redirect(loginUrl)
}
