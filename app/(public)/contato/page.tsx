import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Clock3, LifeBuoy, ShieldCheck } from 'lucide-react'
import { PageHeader } from '@/components/patterns/page-header'
import { PublicHeader } from '@/components/public-header'
import { getOptionalUser } from '@/lib/auth/session'
import { brand } from '@/lib/brand'
import { ContactForm } from './contact-form'
import styles from './contato.module.css'

export const metadata: Metadata = {
  title: 'Contato',
  description:
    'Fale com o Futuro Servidor sobre cursos, acesso, pagamentos, privacidade ou qualquer dúvida sobre sua preparação.',
  alternates: { canonical: '/contato' },
}

export default async function ContactPage() {
  const user = await getOptionalUser()

  return (
    <div className={styles.page}>
      <PublicHeader isAuthenticated={Boolean(user)} backHref="/" backLabel="Voltar para a home" />
      <main className={styles.content}>
        <PageHeader
          kicker="Contato"
          title="Fale com a gente."
          description="Dúvidas sobre um preparatório, acesso, pagamento ou privacidade? Escolha o canal e conte o que precisa."
          meta={<span>Atendimento em português</span>}
        />

        <div className={styles.grid}>
          <ContactForm />

          <aside className={styles.aside}>
            <section className={styles.card}>
              <span className={styles.icon}>
                <LifeBuoy size={18} aria-hidden="true" />
              </span>
              <h2>Suporte e acesso</h2>
              <p>
                Problemas para entrar, assistir a uma aula ou acessar um material do seu
                pacote.
              </p>
              <a href={`mailto:${brand.supportEmail}`}>{brand.supportEmail}</a>
            </section>

            <section className={styles.card}>
              <span className={styles.icon}>
                <ShieldCheck size={18} aria-hidden="true" />
              </span>
              <h2>Privacidade e LGPD</h2>
              <p>
                Solicitações de acesso, correção ou eliminação de dados pessoais e dúvidas
                sobre a política de privacidade.
              </p>
              <a href={`mailto:${brand.supportEmail}`}>{brand.supportEmail}</a>
            </section>

            <section className={styles.noteCard}>
              <span className={styles.noteTitle}>
                <Clock3 size={14} aria-hidden="true" /> Antes de escrever
              </span>
              <p>
                Consulte as <Link href="/faq">perguntas frequentes</Link>, a{' '}
                <Link href="/ajuda">central de ajuda</Link>, os <Link href="/termos">Termos</Link>{' '}
                e a <Link href="/privacidade">Política de Privacidade</Link>.
              </p>
              <Link href="/catalogo" className="ds-button ds-button--secondary ds-button--sm">
                Ver preparatórios <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </section>
          </aside>
        </div>

        <footer className={styles.footer}>
          <span>
            {brand.name} · {brand.descriptor}
          </span>
          <span>
            <Link href="/sobre">Sobre</Link> · <Link href="/termos">Termos</Link> ·{' '}
            <Link href="/privacidade">Privacidade</Link>
          </span>
        </footer>
      </main>
    </div>
  )
}
