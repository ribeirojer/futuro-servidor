import 'server-only'

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;')
}

export async function sendPurchaseEmail(input: {
  to: string
  name: string
  productTitle: string
  orderId: string
  accessUntil: string | null
}) {
  const apiKey = process.env.RESEND_API_KEY
  const from =
    process.env.EMAIL_FROM ?? 'Futuro Servidor <nao-responda@flashcardspro.com.br>'
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000').replace(/\/$/, '')

  if (!apiKey) {
    console.info('[email] RESEND_API_KEY ausente; e-mail de compra não enviado.')
    return
  }

  const name = escapeHtml(input.name)
  const productTitle = escapeHtml(input.productTitle)
  const accessUntil = input.accessUntil
    ? new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' }).format(new Date(input.accessUntil))
    : 'acesso vitalício'

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:32px;color:#0f172a">
      <p style="font-size:11px;letter-spacing:1.5px;color:#b45309;font-weight:700">FUTURO SERVIDOR</p>
      <h1 style="font-family:Georgia,serif;font-size:30px;line-height:1.1;margin:16px 0">Seu acesso está liberado, ${name}.</h1>
      <p style="font-size:14px;line-height:1.7;color:#475569">
        O pagamento do preparatório <strong>${productTitle}</strong> foi confirmado.
        Seu acesso vai até <strong>${accessUntil}</strong>.
      </p>
      <p style="margin:28px 0">
        <a href="${appUrl}/app" style="display:inline-block;background:#f97316;color:#fff;text-decoration:none;font-weight:700;padding:14px 22px;border-radius:8px">
          Começar a estudar
        </a>
      </p>
      <p style="font-size:12px;color:#64748b">Pedido: ${escapeHtml(input.orderId)}</p>
      <p style="font-size:12px;color:#64748b">Se precisar de ajuda, responda este e-mail.</p>
    </div>
  `

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: input.to,
        subject: `Acesso liberado: ${input.productTitle}`,
        html,
      }),
      signal: AbortSignal.timeout(15_000),
    })

    if (!response.ok) {
      const detail = await response.text()
      console.error('[email] Falha ao enviar e-mail de compra:', response.status, detail)
    }
  } catch (error) {
    console.error('[email] Erro ao enviar e-mail de compra:', error)
  }
}
