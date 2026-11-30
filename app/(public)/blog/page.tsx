import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, BookOpen, Sparkles } from 'lucide-react'
import { PageHeader } from '@/components/patterns/page-header'
import { SectionHeader } from '@/components/patterns/section-header'
import { EmptyState } from '@/components/patterns/state-panel'
import { PublicHeader } from '@/components/public-header'
import { getOptionalUser } from '@/lib/auth/session'
import { brand } from '@/lib/brand'
import { blogPosts, featuredBlogPost } from '@/lib/blog'
import styles from './blog.module.css'

export const metadata: Metadata = {
  title: 'Blog',
  description:
    'Guias de estudo, concursos e bastidores da produção de conteúdo do Futuro Servidor.',
  alternates: { canonical: '/blog' },
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName: brand.name,
    title: 'Blog — Futuro Servidor',
    description:
      'Guias de estudo, concursos e bastidores da produção de conteúdo do Futuro Servidor.',
    url: '/blog',
    images: [
      {
        url: '/brand/og.png',
        width: 1200,
        height: 630,
        alt: 'Blog — Futuro Servidor',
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
  const user = await getOptionalUser()
  const baseUrl = brand.url.replace(/\/$/, '')
  const featured = featuredBlogPost
  const rest = blogPosts.filter((post) => post.slug !== featured.slug)

  const blogJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: `Blog — ${brand.name}`,
    description:
      'Guias de estudo, concursos e bastidores da produção de conteúdo do Futuro Servidor.',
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
      <PublicHeader isAuthenticated={Boolean(user)} backHref="/" backLabel="Voltar para a home" />

      <main className={styles.content}>
        <PageHeader
          kicker="Blog"
          title="Estudo com direção."
          description="Guias para entender o edital, organizar a rotina e estudar com critério. Também abrimos os bastidores de como o conteúdo é produzido."
          meta={
            <span>
              {blogPosts.length} {blogPosts.length === 1 ? 'artigo' : 'artigos'}
            </span>
          }
          actions={
            <Link href="/como-produzimos" className="ds-button ds-button--secondary">
              Como produzimos
            </Link>
          }
        />

        {blogPosts.length === 0 ? (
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
        ) : (
          <>
            <section className={styles.featuredSection} aria-label="Artigo em destaque">
              <SectionHeader
                kicker="Em destaque"
                title="Comece por aqui."
                description="O artigo que ajuda a entender o momento atual."
              />
              <Link href={`/blog/${featured.slug}`} className={styles.featured}>
                <span className={styles.category}>{featured.category}</span>
                <h2>{featured.title}</h2>
                <p>{featured.excerpt}</p>
                <span className={styles.meta}>
                  {dateFormatter.format(new Date(featured.publishedAt))} ·{' '}
                  {featured.readingMinutes} min de leitura
                </span>
                <span className={styles.readMore}>
                  Ler artigo <ArrowRight size={14} aria-hidden="true" />
                </span>
              </Link>
            </section>

            <section className={styles.listSection} aria-label="Outros artigos">
              <SectionHeader
                title="Outros artigos"
                description="Método, concursos e decisões de produção."
                meta={
                  <span>
                    {rest.length} {rest.length === 1 ? 'artigo' : 'artigos'}
                  </span>
                }
              />

              {rest.length === 0 ? (
                <p className={styles.note}>Novos artigos em breve.</p>
              ) : (
                <div className={styles.grid}>
                  {rest.map((post) => (
                    <Link key={post.slug} href={`/blog/${post.slug}`} className={styles.card}>
                      <span className={styles.category}>{post.category}</span>
                      <h3>{post.title}</h3>
                      <p>{post.excerpt}</p>
                      <span className={styles.cardFoot}>
                        <span>
                          {dateFormatter.format(new Date(post.publishedAt))} ·{' '}
                          {post.readingMinutes} min
                        </span>
                        <ArrowRight size={14} aria-hidden="true" />
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </section>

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
        )}

        <footer className={styles.footer}>
          <span>
            {brand.name} · {brand.descriptor}
          </span>
          <span>
            <Link href="/concursos">Concursos</Link> · <Link href="/catalogo">Preparatórios</Link>{' '}
            · <Link href="/como-produzimos">Como produzimos</Link> · <Link href="/faq">FAQ</Link>
          </span>
        </footer>
      </main>
    </div>
  )
}
