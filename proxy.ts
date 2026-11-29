import type { NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/proxy'

export async function proxy(request: NextRequest) {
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
  ],
}
