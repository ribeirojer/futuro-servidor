import type { ReactNode } from 'react'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { PageHeader } from '@/components/patterns/page-header'
import { brand } from '@/lib/brand'
import styles from './legal-page.module.css'

export type LegalSection = {
  id: string
  title: string
  content: ReactNode
}

export function LegalPage({
  kicker,
  title,
  description,
  updatedAt,
  sections,
}: {
  kicker: string
  title: string
  description: string
  updatedAt: string
  sections: LegalSection[]
}) {
  return (
    <div className={styles.page}>
      <main className={styles.content}>
        <PageHeader
          breadcrumb={
            <nav aria-label="Breadcrumb">
              <Link href="/">Início</Link> <span aria-hidden="true">/</span>{' '}
              <span>{title}</span>
            </nav>
          }
          kicker={kicker}
          title={title}
          description={description}
          meta={<span>Última atualização: {updatedAt}</span>}
        />

        <div className={styles.grid}>
          <aside className={styles.toc}>
            <span className="ds-kicker">Nesta página</span>
            <nav aria-label={`Índice de ${title}`}>
              {sections.map((section) => (
                <a key={section.id} href={`#${section.id}`}>
                  {section.title}
                </a>
              ))}
            </nav>
            <a href={`mailto:${brand.supportEmail}`} className={styles.support}>
              Falar com o suporte <ArrowUpRight size={13} aria-hidden="true" />
            </a>
          </aside>

          <article className={styles.body}>
            {sections.map((section) => (
              <section key={section.id} id={section.id}>
                <h2>{section.title}</h2>
                {section.content}
              </section>
            ))}
          </article>
        </div>
      </main>
    </div>
  )
}
