import Link from 'next/link'
import { ArrowLeft, ArrowRight, Compass, LifeBuoy } from 'lucide-react'
import { brand } from '@/lib/brand'
import styles from './not-found-content.module.css'

export function NotFoundContent() {
  return (
    <div className={styles.page}>
      <main className={styles.content}>
        <section className={styles.card}>
          <span className={styles.code} aria-hidden="true">
            404
          </span>
          <span className={styles.icon}>
            <Compass size={15} aria-hidden="true" /> Fora do edital
          </span>
          <h1 className={styles.title}>Essa página saiu do edital.</h1>
          <p className={styles.text}>
            O endereço acessado não existe, foi movido ou não está mais disponível. Volte para a
            home ou encontre seu próximo preparatório no catálogo.
          </p>
          <div className={styles.actions}>
            <Link href="/" className="ds-button ds-button--primary">
              <ArrowLeft size={15} aria-hidden="true" /> Voltar para a home
            </Link>
            <Link href="/catalogo" className="ds-button ds-button--secondary">
              Ver preparatórios <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
          <a href={`mailto:${brand.supportEmail}`} className={styles.support}>
            <LifeBuoy size={14} aria-hidden="true" /> Precisa de ajuda? {brand.supportEmail}
          </a>
        </section>
      </main>
    </div>
  )
}
