import type { EmailOtpType } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import { safeNext } from '@/lib/auth/next'
import { createClient } from '@/lib/supabase/server'

const supportedTypes = new Set<EmailOtpType>([
  'signup',
  'recovery',
  'invite',
  'email',
  'email_change',
  'magiclink',
])

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const tokenHash = searchParams.get('token_hash')
  const type = searchParams.get('type') as EmailOtpType | null
  const next = safeNext(searchParams.get('next'))

  if (tokenHash && type && supportedTypes.has(type)) {
    const supabase = await createClient()
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    })

    if (!error) {
      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  const loginUrl = new URL('/entrar', origin)
  loginUrl.searchParams.set('error', 'auth')
  loginUrl.searchParams.set('next', next)
  return NextResponse.redirect(loginUrl)
}
