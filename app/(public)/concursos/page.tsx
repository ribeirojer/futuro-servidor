import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { PageHeader } from '@/components/patterns/page-header'
import { SectionHeader } from '@/components/patterns/section-header'
import { EmptyState } from '@/components/patterns/state-panel'
import { PublicHeader } from '@/components/public-header'
import { getOptionalUser } from '@/lib/auth/session'
import { brand } from '@/lib/brand'
import { getCatalogExams } from '@/lib/catalog'
import { catalogStatusLabel, catalogStatusTone } from '@/lib/catalog-types'
import type { CatalogExam, CatalogStatus } from '@/lib/catalog-types'
import styles from './concursos.module.css'

export const metadata: Metadata = {
  title: 'Concursos públicos',
  description:
    'Índice de concursos públicos com preparatórios do Futuro Servidor. Veja cargo, banca, remuneração e a página completa de cada concurso.',
  alternates: { canonical: '/concursos' },
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName: brand.name,
    title: 'Concursos públicos — Futuro Servidor',
    description:
      'Encontre o concurso certo para a sua próxima etapa: cargo, banca, remuneração e preparatório completo.',
    url: `/concursos`,
    images: [
      {
        url: '/brand/og.png',
        width: 1200,
        height: 630,
        alt: 'Concursos públicos — Futuro Servidor',
      },
    ],
  },
}

type StatusGroup = {
  id: string
  label: string
  status: CatalogStatus
  description: string
}

const groups: StatusGroup[] = [
  {
    id: 'edital-aberto',
    label: 'Edital aberto',
    status: 'EDITAL ABERTO',
    description: 'Concursos com edital publicado e preparatório disponível.',
  },
  {
    id: 'autorizado',
    label: 'Autorizado',
    status: 'AUTORIZADO',
    description: 'Concursos autorizados, com edital e banca definidos.',
  },
  {
    id: 'previsto',
    label: 'Previsto',
    status: 'PREVISTO',
    description: 'Concursos anunciados ou em fase de planejamento.',
  },
]

function groupExams(exams: CatalogExam[]) {
  return groups
    .map((group) => ({
      ...group,
      exams: exams.filter((exam) => exam.status === group.status),
    }))
    .filter((group) => group.exams.length > 0)
}

export default async function ExamsHubPage() {
  const [exams, user] = await Promise.all([getCatalogExams(), getOptionalUser()])
  const grouped = groupExams(exams)
  const baseUrl = brand.url.replace(/\/$/, '')

  const collectionJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Concursos públicos — Futuro Servidor',
    description:
      'Índice de concursos públicos com preparatórios do Futuro Servidor.',
    url: `${baseUrl}/concursos`,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: exams.length,
      itemListElement: exams.map((exam, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: `${baseUrl}/concursos/${exam.slug}`,
        name: `${exam.title} — ${exam.role}`,
      })),
    },
  }

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Início',
        item: `${baseUrl}/`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Concursos',
        item: `${baseUrl}/concursos`,
      },
    ],
  }

  return (
    <div className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, '\\u003c') }}
      />
      <PublicHeader isAuthenticated={Boolean(user)} backHref="/" backLabel="Voltar para a home" />

      <main className={styles.content}>
        <PageHeader
          kicker="Concursos"
          title="Concursos públicos."
          description="Reunimos os concursos com preparatórios do Futuro Servidor. Cada página traz cargo, banca, remuneração, disciplinas e o caminho para começar."
          meta={
            <span>
              {exams.length} {exams.length === 1 ? 'concurso' : 'concursos'} no índice
            </span>
          }
          actions={
            <Link href="/catalogo" className="ds-button ds-button--secondary">
              Ver preparatórios
            </Link>
          }
        />

        {exams.length === 0 ? (
          <div className={styles.empty}>
            <EmptyState
              title="Nenhum concurso publicado ainda."
              description="Quando um concurso com preparatório estiver disponível, ele aparece neste índice."
              action={
                <Link href="/catalogo" className="ds-button ds-button--primary ds-button--sm">
                  Ver catálogo <ArrowRight size={14} aria-hidden="true" />
                </Link>
              }
            />
          </div>
        ) : (
          <>
            <nav className={styles.jumpNav} aria-label="Ir para uma situação de concurso">
              {grouped.map((group) => (
                <a key={group.id} href={`#${group.id}`} className={styles.jumpLink}>
                  {group.label}
                  <span className={styles.jumpCount} aria-hidden="true">
                    {group.exams.length}
                  </span>
                </a>
              ))}
            </nav>

            <div className={styles.groups}>
              {grouped.map((group) => (
                <section
                  key={group.id}
                  id={group.id}
                  className={styles.group}
                  aria-label={group.label}
                >
                  <SectionHeader
                    title={group.label}
                    description={group.description}
                    meta={
                      <span>
                        {group.exams.length}{' '}
                        {group.exams.length === 1 ? 'concurso' : 'concursos'}
                      </span>
                    }
                  />

                  <div className={styles.list}>
                    {group.exams.map((exam) => (
                      <Link key={exam.id} href={`/concursos/${exam.slug}`} className={styles.exam}>
                        <span className={styles.examIdentity}>
                          <span
                            className={`ds-badge ds-badge--${catalogStatusTone[exam.status]}`}
                          >
                            {catalogStatusLabel(exam.status)}
                          </span>
                          <strong>{exam.title}</strong>
                          <span>{exam.role}</span>
                        </span>

                        <span className={styles.examFacts}>
                          <span>
                            <small>Banca</small>
                            {exam.board}
                          </span>
                          <span>
                            <small>Categoria</small>
                            {exam.category}
                          </span>
                          <span>
                            <small>Remuneração</small>
                            {exam.salary}
                          </span>
                        </span>

                        <span className={styles.examArrow} aria-hidden="true">
                          <ArrowRight size={16} />
                        </span>
                      </Link>
                    ))}
                  </div>
                </section>
              ))}
            </div>

            <section className={styles.cta}>
              <div>
                <span className="ds-kicker">Próximo passo</span>
                <h2>Encontre o preparatório certo.</h2>
                <p>
                  Compare os pacotes, veja o que está incluso e comece pelo concurso que faz
                  sentido para a sua carreira.
                </p>
              </div>
              <Link href="/catalogo" className="ds-button ds-button--primary">
                Ver preparatórios <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </section>
          </>
        )}

        <footer className={styles.footer}>
          <span>
            {brand.name} · {brand.descriptor}
          </span>
          <span>
            <Link href="/catalogo">Preparatórios</Link> · <Link href="/sobre">Sobre</Link> ·{' '}
            <Link href="/faq">FAQ</Link> · <Link href="/contato">Contato</Link>
          </span>
        </footer>
      </main>
    </div>
  )
}
