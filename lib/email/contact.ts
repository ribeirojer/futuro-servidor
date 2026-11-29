import 'server-only'

import { brand } from '@/lib/brand'

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;')
}

export async function sendContactEmail(input: {
  name: string
  email: string
  topic: string
  message: string
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY
  const from =
    process.env.EMAIL_FROM ?? 'Futuro Servidor <nao-responda@flashcardspro.com.br>'

  if (!apiKey) {
    console.error('[email] RESEND_API_KEY ausente; contato não enviado.')
    return false
  }

  const name = escapeHtml(input.name)
  const email = escapeHtml(input.email)
  const topic = escapeHtml(input.topic)
  const message = escapeHtml(input.message).replaceAll('\n', '<br />')
  const subjectName = input.name.replace(/[\r\n]+/g, ' ').trim()

  const html = `
    <div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;margin:0 auto;padding:28px;color:#0f172a">
      <p style="font-size:11px;letter-spacing:1.5px;color:#b45309;font-weight:700">FUTURO SERVIDOR · CONTATO</p>
      <h1 style="font-family:Georgia,serif;font-size:28px;line-height:1.2;margin:14px 0 8px">Nova mensagem de contato</h1>
      <p style="font-size:13px;line-height:1.6;color:#64748b;margin:0 0 20px">${topic}</p>
      <table cellpadding="0" cellspacing="0" border="0" style="width:100%;font-size:14px;line-height:1.6">
        <tr><td style="padding:8px 0;color:#64748b;width:90px">Nome</td><td style="padding:8px 0;color:#0f172a">${name}</td></tr>
        <tr><td style="padding:8px 0;color:#64748b">E-mail</td><td style="padding:8px 0;color:#0f172a">${email}</td></tr>
      </table>
      <div style="margin-top:18px;padding:16px;border:1px solid #e2e8f0;border-radius:8px;background:#f8fafc;font-size:14px;line-height:1.7;color:#334155">
        ${message}
      </div>
      <p style="font-size:12px;color:#94a3b8;margin-top:20px">Responda este e-mail para falar diretamente com ${name}.</p>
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
        to: brand.supportEmail,
        reply_to: input.email,
        subject: `[Contato] ${input.topic} — ${subjectName}`,
        html,
      }),
      signal: AbortSignal.timeout(15_000),
    })

    if (!response.ok) {
      const detail = await response.text()
      console.error('[email] Falha ao enviar contato:', response.status, detail)
      return false
    }

    return true
  } catch (error) {
    console.error('[email] Erro ao enviar contato:', error)
    return false
  }
}
