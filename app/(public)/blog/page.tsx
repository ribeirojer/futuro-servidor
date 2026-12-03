import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, BookOpen, Landmark, ListChecks, Sparkles } from 'lucide-react'
import { PageHeader } from '@/components/patterns/page-header'
import { EmptyState } from '@/components/patterns/state-panel'
import { BlogExplorer } from './blog-explorer'
import { NewsletterForm } from '@/components/newsletter-form'
import { brand } from '@/lib/brand'
import { blogPosts, featuredBlogPost } from '@/lib/blog'
import styles from './blog.module.css'

export const metadata: Metadata = {
  title: 'Conhecimento',
  description:
    'Guias, análises e ferramentas para transformar a preparação para concursos em um plano concreto.',
  alternates: { canonical: '/blog' },
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName: brand.name,
    title: 'Conhecimento — Futuro Servidor',
    description:
      'Guias, análises e ferramentas para transformar a preparação para concursos em um plano concreto.',
    url: '/blog',
    images: [
      {
        url: '/brand/og.png',
        width: 1200,
        height: 630,
        alt: 'Conhecimento — Futuro Servidor',
      },
    ],
  },
}

const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'long',
  year: 'numeric',
  timeZone: 'America/Sao_Paulo',
})

export default async function BlogPage() {
  const baseUrl = brand.url.replace(/\/$/, '')
  const featured = featuredBlogPost
  const cardPosts = blogPosts.map(
    ({ slug, title, excerpt, category, readingMinutes, publishedAt }) => ({
      slug,
      title,
      excerpt,
      category,
      readingMinutes,
      publishedAt,
    })
  )

  const blogJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: `Conhecimento — ${brand.name}`,
    description:
      'Guias, análises e ferramentas para transformar a preparação para concursos em um plano concreto.',
    url: `${baseUrl}/blog`,
    blogPost: blogPosts.map((post) => ({
      '@type': 'BlogPosting',
      headline: post.title,
      url: `${baseUrl}/blog/${post.slug}`,
      datePublished: post.publishedAt,
      author: {
        '@type': 'Organization',
        name: brand.name,
      },
    })),
  }

  return (
    <div className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogJsonLd).replace(/</g, '\\u003c') }}
      />
      <main className={styles.content}>
        <PageHeader
          kicker="Conhecimento"
          title="Estude com direção."
          description="Guias, análises e ferramentas para transformar sua preparação em um plano concreto."
          meta={
            <span>
              {blogPosts.length} {blogPosts.length === 1 ? 'artigo' : 'artigos'} · 4 assuntos
            </span>
          }
          actions={
            <Link href="#materiais" className="ds-button ds-button--secondary">
              Materiais gratuitos
            </Link>
          }
        />

        {featured ? (
          <>
            <section className={styles.featuredSection} aria-labelledby="destaque-title">
              <div className={styles.featuredHead}>
                <span className="ds-kicker">Destaque editorial</span>
                <span className={styles.featuredHeadNote}>Seleção da redação</span>
              </div>

              <Link href={`/blog/${featured.slug}`} className={styles.featured}>
                <div className={styles.featuredCopy}>
                  <div className={styles.featuredMeta}>
                    <span className={styles.category}>{featured.category}</span>
                    <span>{dateFormatter.format(new Date(featured.publishedAt))}</span>
                    <span>{featured.readingMinutes} min de leitura</span>
                  </div>
                  <h2 id="destaque-title">{featured.title}</h2>
                  <p>{featured.excerpt}</p>
                  <span className={styles.readMore}>
                    Ler artigo <ArrowRight size={14} aria-hidden="true" />
                  </span>
                </div>

                <div className={styles.featuredCover} aria-hidden="true">
                  <span className={styles.coverTop}>Edital em foco</span>
                  <strong className={styles.coverLabel}>{featured.coverLabel ?? 'Destaque'}</strong>
                  <span className={styles.coverLine} />
                  <span className={styles.coverFoot}>{featured.category}</span>
                  <Image
                    src="/brand/mark-dark.svg"
                    alt=""
                    width={150}
                    height={150}
                    className={styles.coverMark}
                  />
                </div>
              </Link>
            </section>

            <BlogExplorer posts={cardPosts} excludeSlug={featured.slug} />

            <section className={styles.transparency}>
              <span className={styles.transparencyIcon}>
                <Sparkles size={17} aria-hidden="true" />
              </span>
              <div>
                <strong>Conteúdo com apoio de IA, fontes explícitas.</strong>
                <p>
                  A redação usa IA para acelerar rascunhos e organização. Cada artigo indica as
                  fontes usadas. Entenda o processo em{' '}
                  <Link href="/como-produzimos">Como produzimos</Link>.
                </p>
              </div>
            </section>
          </>
        ) : (
          <div className={styles.empty}>
            <EmptyState
              icon={<BookOpen size={20} aria-hidden="true" />}
              title="Os primeiros artigos estão em produção."
              description="Enquanto isso, conheça os preparatórios disponíveis."
              action={
                <Link href="/catalogo" className="ds-button ds-button--primary ds-button--sm">
                  Ver preparatórios <ArrowRight size={14} aria-hidden="true" />
                </Link>
              }
            />
          </div>
        )}

        <section id="materiais" className={styles.materials} aria-labelledby="materiais-title">
          <div className={styles.materialsCopy}>
            <span className="ds-kicker">Materiais gratuitos</span>
            <h2 id="materiais-title">Ferramentas para a próxima etapa.</h2>
            <p>
              Checklists, guias de concursos e preparatórios para transformar leitura em
              estudo aplicado.
            </p>
          </div>

          <div className={styles.materialLinks}>
            <Link href="/checklist-edital" className={styles.materialLink}>
              <ListChecks size={18} aria-hidden="true" />
              <strong>Checklist do edital</strong>
              <span>Transforme o documento em um plano de estudo.</span>
            </Link>
            <Link href="/concursos" className={styles.materialLink}>
              <Landmark size={18} aria-hidden="true" />
              <strong>Guias de concursos</strong>
              <span>Cargo, banca, disciplinas e caminhos de preparação.</span>
            </Link>
            <Link href="/catalogo" className={styles.materialLink}>
              <BookOpen size={18} aria-hidden="true" />
              <strong>Preparatórios</strong>
              <span>Aulas, materiais e trilha organizados pelo edital.</span>
            </Link>
          </div>
        </section>

        <NewsletterForm source="blog" headingLevel={2} variant="blog" />
      </main>
    </div>
  )
}
