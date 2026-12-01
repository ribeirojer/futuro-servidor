import { NextResponse } from 'next/server'
import { unsubscribeNewsletter } from '@/lib/newsletter/service'

export const dynamic = 'force-dynamic'

async function handle(request: Request, status: number) {
  const token = new URL(request.url).searchParams.get('token') ?? ''

  if (token) {
    await unsubscribeNewsletter(token)
  }

  return NextResponse.redirect(new URL('/newsletter/descadastrado', request.url), status)
}

export async function GET(request: Request) {
  return handle(request, 307)
}

export async function POST(request: Request) {
  return handle(request, 303)
}
