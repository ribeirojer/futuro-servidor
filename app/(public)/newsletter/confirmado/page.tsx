import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Check } from 'lucide-react'
import styles from '../newsletter.module.css'

export const metadata: Metadata = {
  title: 'Inscrição confirmada',
  robots: { index: false, follow: false },
}

export default async function NewsletterConfirmedPage() {
  return (
    <div className={styles.page}>
      <main className={styles.content}>
        <div className={styles.card}>
          <span className={styles.successIcon} aria-hidden="true">
            <Check size={20} />
          </span>
          <span className={styles.kicker}>Newsletter</span>
          <h1 className={styles.title}>Inscrição confirmada.</h1>
          <p className={styles.text}>
            Você está na lista. O checklist do edital já está disponível e os próximos avisos
            chegarão no e-mail confirmado. Se quiser sair, use o link no rodapé de qualquer
            e-mail.
          </p>
          <div className={styles.actions}>
            <Link href="/checklist-edital" className="ds-button ds-button--primary">
              Abrir o checklist <ArrowRight size={14} aria-hidden="true" />
            </Link>
            <Link href="/catalogo" className="ds-button ds-button--secondary">
              Ver preparatórios
            </Link>
          </div>
          <p className={styles.note}>
            O checklist é um material gratuito. Se quiser a preparação completa, veja os
            preparatórios disponíveis.
          </p>
        </div>
      </main>
    </div>
  )
}
