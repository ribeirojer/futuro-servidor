import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Check } from 'lucide-react'
import styles from '../newsletter.module.css'

export const metadata: Metadata = {
  title: 'Inscrição removida',
  robots: { index: false, follow: false },
}

export default async function NewsletterUnsubscribedPage() {
  return (
    <div className={styles.page}>
      <main className={styles.content}>
        <div className={styles.card}>
          <span className={styles.successIcon} aria-hidden="true">
            <Check size={20} />
          </span>
          <span className={styles.kicker}>Newsletter</span>
          <h1 className={styles.title}>Inscrição removida.</h1>
          <p className={styles.text}>
            Se este e-mail estava na lista, ele não receberá mais os avisos. Você continua com
            acesso normal à plataforma e aos materiais de estudo.
          </p>
          <div className={styles.actions}>
            <Link href="/" className="ds-button ds-button--secondary">
              Voltar para a home
            </Link>
            <Link href="/blog" className="ds-button ds-button--secondary">
              Ler o blog <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
          <p className={styles.note}>
            Se quiser voltar no futuro, a inscrição pode ser refeita na home.
          </p>
        </div>
      </main>
    </div>
  )
}
