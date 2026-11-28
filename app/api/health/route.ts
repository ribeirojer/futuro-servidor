export const dynamic = 'force-dynamic'

export function GET() {
  return Response.json({
    status: 'ok',
    service: 'futuro-servidor',
    timestamp: new Date().toISOString(),
  })
}
