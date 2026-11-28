export const dynamic = 'force-dynamic'

export function GET() {
  return Response.json({
    status: 'ok',
    service: 'trilha',
    timestamp: new Date().toISOString(),
  })
}
