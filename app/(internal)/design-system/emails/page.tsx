import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, Code2, Mail, Palette } from 'lucide-react'
import { renderContactEmail } from '@/lib/email/contact'
import {
  renderNewsletterConfirmationEmail,
  renderNewsletterWelcomeEmail,
} from '@/lib/email/newsletter'
import { emailAppUrl } from '@/lib/email/layout'
import { renderPurchaseEmail } from '@/lib/email/purchase'
import { EmailPreview } from './email-preview'
import styles from './emails.module.css'

export const metadata: Metadata = {
  title: 'E-mails',
  description: 'Templates transacionais do Futuro Servidor usando os tokens do design system.',
  robots: { index: false, follow: false },
}

const previews = [
  {
    id: 'compra',
    title: 'Compra confirmada',
    subject: 'Acesso liberado: Preparatório TJSP',
    description:
      'Confirma o pagamento, mostra o prazo de acesso e leva direto para a área do aluno.',
    html: renderPurchaseEmail({
      to: 'ana.souza@exemplo.com',
      name: 'Ana Souza',
      productTitle: 'Preparatório TJSP — Escrevente',
      orderId: 'FS-2026-0142',
      accessUntil: '2027-12-01T12:00:00.000Z',
    }),
  },
  {
    id: 'confirmacao',
    title: 'Confirmação da newsletter',
    subject: 'Confirme seu e-mail — Futuro Servidor',
    description:
      'Pedido de confirmação em dupla opt-in, com privacidade explícita antes da inscrição valer.',
    html: renderNewsletterConfirmationEmail({
      to: 'ana.souza@exemplo.com',
      token: '8f14e45f-ceea-467f-a1b2-3f4c5d6e7f80',
    }),
  },
  {
    id: 'boas-vindas',
    title: 'Boas-vindas da newsletter',
    subject: 'Seu checklist do edital está pronto',
    description:
      'Entrega o checklist, explica a frequência dos avisos e mantém o descadastro no rodapé.',
    html: renderNewsletterWelcomeEmail({
      to: 'ana.souza@exemplo.com',
      unsubscribeToken: '8f14e45f-ceea-467f-a1b2-3f4c5d6e7f80',
    }),
  },
  {
    id: 'contato',
    title: 'Contato do site',
    subject: '[Contato] Dúvidas sobre um preparatório — Marina Costa',
    description:
      'Notificação interna com assunto, dados de quem escreveu, mensagem e resposta direta.',
    html: renderContactEmail({
      name: 'Marina Costa',
      email: 'marina.costa@exemplo.com',
      topic: 'Dúvidas sobre um preparatório',
      message:
        'Olá! Gostaria de saber se o Preparatório TJSP inclui as aulas de Direito Administrativo do edital mais recente.\n\nTambém queria confirmar até quando consigo assistir às aulas depois da prova.',
    }),
  },
]

export default function EmailsPage() {
  const appUrl = emailAppUrl()

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerCopy}>
          <span className="ds-kicker">Design System · E-mails</span>
          <h1 className={styles.headerTitle}>A mesma escola na caixa de entrada.</h1>
          <p className={styles.headerLead}>
            Os e-mails usam os mesmos tokens, raios e hierarquia do produto — traduzidos para
            HTML de e-mail: tabelas, estilo inline e valores fixos. O tema é escuro, com canvas
            navy, superfície elevada, a linha laranja da marca e um único CTA por mensagem.
          </p>
          <div className={styles.headerActions}>
            <Link href="/design-system" className="ds-button ds-button--secondary ds-button--sm">
              <ArrowLeft size={14} aria-hidden="true" /> Voltar ao design system
            </Link>
          </div>
        </div>
        <div className={styles.headerMeta}>
          <span className="ds-badge ds-badge--accent">Transacional</span>
          <span className="ds-badge ds-badge--neutral">560 px</span>
          <span className="ds-badge ds-badge--neutral">Tema escuro</span>
        </div>
      </header>

      <main className={styles.main}>
        <section className={styles.intro} aria-label="Contrato dos e-mails">
          <div className={styles.note}>
            <Palette size={18} aria-hidden="true" />
            <strong>Tokens com ponte</strong>
            <p>
              <code>lib/email/theme.ts</code> fixa os valores do tema escuro. Clientes de e-mail
              não aceitam <code>var(--ds-*)</code>.
            </p>
          </div>
          <div className={styles.note}>
            <Code2 size={18} aria-hidden="true" />
            <strong>Uma composição</strong>
            <p>
              <code>lib/email/layout.ts</code> concentra cabeçalho, título, CTA, detalhes e
              rodapé. O template só escreve o conteúdo.
            </p>
          </div>
          <div className={styles.note}>
            <Mail size={18} aria-hidden="true" />
            <strong>Conteúdo primeiro</strong>
            <p>
              560 px, corpo de 16 px, prévia na caixa de entrada e rodapé com privacidade e
              descadastro. Botão laranja com texto navy.
            </p>
          </div>
        </section>

        <section className={styles.grid} aria-label="Prévias dos e-mails">
          {previews.map((preview) => (
            <article key={preview.id} className={styles.card}>
              <div className={styles.cardHead}>
                <div>
                  <h2 className={styles.cardTitle}>{preview.title}</h2>
                  <p className={styles.cardDescription}>{preview.description}</p>
                </div>
                <span className="ds-badge ds-badge--neutral">E-mail</span>
              </div>
              <p className={styles.subject}>
                <span>Assunto</span> {preview.subject}
              </p>
              <EmailPreview
                html={preview.html.replaceAll(appUrl, '')}
                title={`Prévia do e-mail: ${preview.title}`}
              />
            </article>
          ))}
        </section>

        <footer className={styles.footer}>
          <span>Futuro Servidor · E-mails v1.0</span>
          <Link href="/design-system" className="ds-button ds-button--secondary ds-button--sm">
            <ArrowLeft size={14} aria-hidden="true" /> Voltar ao design system
          </Link>
        </footer>
      </main>
    </div>
  )
}
