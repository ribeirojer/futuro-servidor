import 'server-only'

import { brand } from '@/lib/brand'
import {
  emailBadge,
  emailButton,
  emailCaption,
  emailDetails,
  emailLink,
  emailPanel,
  emailParagraph,
  escapeHtml,
  renderEmailLayout,
} from './layout'

type ContactEmailInput = {
  name: string
  email: string
  topic: string
  message: string
}

export function renderContactEmail(input: ContactEmailInput) {
  const message = escapeHtml(input.message).replaceAll('\n', '<br />')

  const content = [
    emailBadge(input.topic),
    emailParagraph('Uma pessoa enviou uma mensagem pelo formulário de contato do site.'),
    emailDetails([
      { label: 'Nome', value: input.name },
      { label: 'E-mail', value: input.email },
    ]),
    emailPanel(message),
    emailButton(`mailto:${input.email}`, 'Responder mensagem'),
    emailCaption(
      `A resposta vai direto para ${emailLink(`mailto:${input.email}`, input.email)}.`
    ),
  ].join('')

  return renderEmailLayout({
    previewText: `Nova mensagem de contato sobre ${input.topic}.`,
    eyebrow: 'Contato',
    title: 'Nova mensagem de contato.',
    content,
    reason: 'Você recebeu este e-mail porque alguém usou o formulário de contato do Futuro Servidor.',
  })
}

export async function sendContactEmail(input: ContactEmailInput): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY
  const from =
    process.env.EMAIL_FROM ?? 'Futuro Servidor <nao-responda@flashcardspro.com.br>'

  if (!apiKey) {
    console.error('[email] RESEND_API_KEY ausente; contato não enviado.')
    return false
  }

  const subjectName = input.name.replace(/[\r\n]+/g, ' ').trim()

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
        html: renderContactEmail(input),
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
