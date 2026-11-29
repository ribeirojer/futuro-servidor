import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { PageHeader } from '@/components/patterns/page-header'
import { SectionHeader } from '@/components/patterns/section-header'
import { PublicHeader } from '@/components/public-header'
import { getOptionalUser } from '@/lib/auth/session'
import { brand } from '@/lib/brand'
import { allFaqItems, faqCategories } from '@/lib/faq'
import { FaqHash } from './faq-hash'
import styles from './faq.module.css'

export const metadata: Metadata = {
  title: 'Perguntas frequentes',
  description:
    'Respostas sobre acesso, pagamento, garantia, aulas, conta e privacidade no Futuro Servidor.',
  alternates: { canonical: '/faq' },
}

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: allFaqItems.map((item) => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.answer,
    },
  })),
}

export default async function FaqPage() {
  const user = await getOptionalUser()

  return (
    <div className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, '\\u003c') }}
      />
      <FaqHash />
      <PublicHeader isAuthenticated={Boolean(user)} backHref="/" backLabel="Voltar para a home" />

      <main className={styles.content}>
        <PageHeader
          kicker="Central de dúvidas"
          title="Perguntas frequentes."
          description="Acesso, pagamento, aulas, conta e privacidade. Reunimos as respostas que mais aparecem no suporte."
          meta={<span>Atualizado em 29 de novembro de 2026</span>}
          actions={
            <>
              <Link href="/contato" className="ds-button ds-button--primary">
                Falar com a gente <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <Link href="/ajuda" className="ds-button ds-button--secondary">
                Central de ajuda
              </Link>
            </>
          }
        />

        <div className={styles.layout}>
          <aside className={styles.sidebar}>
            <span className="ds-kicker">Assuntos</span>
            <nav aria-label="Categorias de perguntas frequentes">
              {faqCategories.map((category) => (
                <a key={category.id} href={`#${category.id}`}>
                  <span>{category.title}</span>
                  <span className={styles.count} aria-hidden="true">
                    {category.items.length}
                  </span>
                </a>
              ))}
            </nav>
            <div className={styles.sidebarHelp}>
              <p>Não encontrou sua dúvida?</p>
              <Link href="/contato">
                Fale com a gente <ArrowRight size={13} aria-hidden="true" />
              </Link>
            </div>
          </aside>

          <div className={styles.groups}>
            {faqCategories.map((category) => (
              <section
                key={category.id}
                id={category.id}
                className={styles.group}
                aria-label={category.title}
              >
                <SectionHeader title={category.title} description={category.description} />
                <div className={styles.list}>
                  {category.items.map((item) => (
                    <details key={item.id} id={item.id} className="ds-accordion">
                      <summary>{item.question}</summary>
                      <p>
                        {item.answer}
                        {item.action ? (
                          <>
                            <br />
                            <Link href={item.action.href} className={styles.answerLink}>
                              {item.action.label}{' '}
                              <ArrowRight size={13} aria-hidden="true" />
                            </Link>
                          </>
                        ) : null}
                      </p>
                    </details>
                  ))}
                </div>
              </section>
            ))}

            <section className={styles.help} aria-labelledby="faq-help-title">
              <div>
                <span className="ds-kicker">Ainda com dúvida?</span>
                <h2 id="faq-help-title">Fale com a gente.</h2>
                <p>
                  Se a resposta não estiver aqui, envie os detalhes pelo formulário. Respondemos
                  pelo e-mail informado.
                </p>
              </div>
              <div className={styles.helpActions}>
                <Link href="/contato" className="ds-button ds-button--primary">
                  Enviar mensagem <ArrowRight size={15} aria-hidden="true" />
                </Link>
                <Link href="/ajuda" className="ds-button ds-button--ghost">
                  Ver central de ajuda
                </Link>
              </div>
            </section>
          </div>
        </div>

        <footer className={styles.footer}>
          <span>
            {brand.name} · {brand.descriptor}
          </span>
          <span>
            <Link href="/ajuda">Ajuda</Link> · <Link href="/contato">Contato</Link> ·{' '}
            <Link href="/termos">Termos</Link> · <Link href="/privacidade">Privacidade</Link>
          </span>
        </footer>
      </main>
    </div>
  )
}
