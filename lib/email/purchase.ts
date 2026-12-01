import 'server-only'

import { brand } from '@/lib/brand'
import {
  emailAppUrl,
  emailButton,
  emailCaption,
  emailDetails,
  emailParagraph,
  emailStrong,
  escapeHtml,
  renderEmailLayout,
} from './layout'

type PurchaseEmailInput = {
  to: string
  name: string
  productTitle: string
  orderId: string
  accessUntil: string | null
}

export function renderPurchaseEmail(input: PurchaseEmailInput) {
  const accessUntil = input.accessUntil
    ? new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' }).format(new Date(input.accessUntil))
    : null

  const accessSentence = accessUntil
    ? `Seu acesso vai até ${emailStrong(accessUntil)}.`
    : 'Seu acesso é vitalício.'

  const content = [
    emailParagraph(
      `O pagamento de ${emailStrong(input.productTitle)} foi confirmado. ${accessSentence}`
    ),
    emailDetails([
      { label: 'Preparatório', value: input.productTitle },
      { label: 'Acesso', value: accessUntil ?? 'Vitalício' },
      { label: 'Pedido', value: input.orderId },
    ]),
    emailButton(`${emailAppUrl()}/app`, 'Começar a estudar'),
    emailCaption(
      'Precisa de ajuda? Responda este e-mail — a mensagem chega direto para a nossa equipe.'
    ),
  ].join('')

  return renderEmailLayout({
    previewText: accessUntil
      ? `Seu acesso a ${input.productTitle} está liberado até ${accessUntil}.`
      : `Seu acesso a ${input.productTitle} está liberado.`,
    eyebrow: 'Acesso liberado',
    title: `Seu acesso está liberado, ${escapeHtml(input.name)}.`,
    content,
    reason: `Você recebeu este e-mail porque a compra de ${input.productTitle} foi confirmada.`,
  })
}

export async function sendPurchaseEmail(input: PurchaseEmailInput) {
  const apiKey = process.env.RESEND_API_KEY
  const from =
    process.env.EMAIL_FROM ?? 'Futuro Servidor <nao-responda@flashcardspro.com.br>'

  if (!apiKey) {
    console.info('[email] RESEND_API_KEY ausente; e-mail de compra não enviado.')
    return
  }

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
        reply_to: brand.supportEmail,
        subject: `Acesso liberado: ${input.productTitle}`,
        html: renderPurchaseEmail(input),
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
