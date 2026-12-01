import 'server-only'

import { brand } from '@/lib/brand'
import {
  emailAppUrl,
  emailButton,
  emailCaption,
  emailLink,
  emailParagraph,
  emailStrong,
  renderEmailLayout,
} from './layout'

function newsletterFrom() {
  return (
    process.env.NEWSLETTER_FROM ??
    process.env.EMAIL_FROM ??
    'Futuro Servidor <nao-responda@flashcardspro.com.br>'
  )
}

async function send(input: {
  to: string
  subject: string
  html: string
  headers?: Record<string, string>
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY

  if (!apiKey) {
    console.error('[newsletter] RESEND_API_KEY ausente; e-mail não enviado.')
    return false
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: newsletterFrom(),
        to: input.to,
        reply_to: brand.supportEmail,
        subject: input.subject,
        html: input.html,
        ...(input.headers ? { headers: input.headers } : {}),
      }),
      signal: AbortSignal.timeout(15_000),
    })

    if (!response.ok) {
      const detail = await response.text()
      console.error('[newsletter] Falha ao enviar e-mail:', response.status, detail)
      return false
    }

    return true
  } catch (error) {
    console.error('[newsletter] Erro ao enviar e-mail:', error)
    return false
  }
}

export function renderNewsletterConfirmationEmail(input: { to: string; token: string }) {
  const appUrl = emailAppUrl()
  const url = `${appUrl}/newsletter/confirmar?token=${encodeURIComponent(input.token)}`

  const content = [
    emailParagraph(
      `Você pediu para receber avisos de novos editais e o checklist para organizar sua preparação. Confirme o endereço ${emailStrong(input.to)} para ativar a inscrição.`
    ),
    emailButton(url, 'Confirmar inscrição'),
    emailCaption(
      'Se você não pediu esta inscrição, ignore este e-mail. Nada será enviado até a confirmação.'
    ),
    emailCaption(
      `Ao confirmar, você concorda em receber avisos de editais e conteúdos do Futuro Servidor. Pode sair quando quiser pelo link em cada e-mail. Veja a ${emailLink(`${appUrl}/privacidade`, 'Política de Privacidade')}.`
    ),
  ].join('')

  return renderEmailLayout({
    previewText: 'Confirme seu e-mail para receber os avisos de edital e o checklist.',
    eyebrow: 'Avisos de edital',
    title: 'Confirme seu e-mail.',
    content,
    reason: 'Você recebeu este e-mail porque pediu para receber avisos de edital no Futuro Servidor.',
  })
}

export async function sendNewsletterConfirmation(input: {
  to: string
  token: string
}): Promise<boolean> {
  return send({
    to: input.to,
    subject: 'Confirme seu e-mail — Futuro Servidor',
    html: renderNewsletterConfirmationEmail(input),
  })
}

export function renderNewsletterWelcomeEmail(input: {
  to: string
  unsubscribeToken: string
}) {
  const appUrl = emailAppUrl()
  const checklistUrl = `${appUrl}/checklist-edital`
  const unsubscribeUrl = `${appUrl}/newsletter/descadastrar?token=${encodeURIComponent(
    input.unsubscribeToken
  )}`

  const content = [
    emailParagraph(
      `Inscrição confirmada para ${emailStrong(input.to)}. Use o checklist para transformar o edital em um plano de estudo — e conte com a gente quando quiser um preparatório completo.`
    ),
    emailButton(checklistUrl, 'Abrir o checklist do edital'),
    emailCaption(
      'Você receberá avisos de novos editais e conteúdos. Sem spam e sem compartilhar seu e-mail.'
    ),
    emailCaption(
      `Pode sair quando quiser pelo link "Cancelar inscrição" no rodapé. Dúvidas? Fale com ${emailLink(`mailto:${brand.supportEmail}`, brand.supportEmail)}.`
    ),
  ].join('')

  return renderEmailLayout({
    previewText: 'O checklist para transformar o edital em um plano de estudo está pronto.',
    eyebrow: 'Avisos de edital',
    title: 'Seu checklist está pronto.',
    content,
    reason: 'Você recebeu este e-mail porque confirmou a inscrição na lista de avisos de edital.',
    unsubscribeUrl,
  })
}

export async function sendNewsletterWelcome(input: {
  to: string
  unsubscribeToken: string
}): Promise<boolean> {
  const unsubscribeUrl = `${emailAppUrl()}/newsletter/descadastrar?token=${encodeURIComponent(
    input.unsubscribeToken
  )}`

  return send({
    to: input.to,
    subject: 'Seu checklist do edital está pronto',
    html: renderNewsletterWelcomeEmail(input),
    headers: {
      'List-Unsubscribe': `<${unsubscribeUrl}>`,
      'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
    },
  })
}
