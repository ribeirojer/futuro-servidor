import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, ExternalLink, Sparkles } from 'lucide-react'
import { PageHeader } from '@/components/patterns/page-header'
import { PublicHeader } from '@/components/public-header'
import { getOptionalUser } from '@/lib/auth/session'
import { brand } from '@/lib/brand'
import { blogPosts, getBlogPost } from '@/lib/blog'
import styles from './post.module.css'

type PostPageProps = {
  params: Promise<{ slug: string }>
}

const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'long',
  year: 'numeric',
  timeZone: 'America/Sao_Paulo',
})

export const dynamicParams = false

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }))
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { slug } = await params
  const post = getBlogPost(slug)

  if (!post) {
    return {
      title: 'Artigo não encontrado',
      robots: { index: false, follow: false },
    }
  }

  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: 'article',
      locale: 'pt_BR',
      siteName: brand.name,
      title: post.title,
      description: post.excerpt,
      url: `/blog/${post.slug}`,
      publishedTime: post.publishedAt,
      authors: [post.author],
      images: [
        {
          url: '/brand/og.png',
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
    },
  }
}

export default async function BlogPostPage({ params }: PostPageProps) {
  const { slug } = await params
  const post = getBlogPost(slug)
  const user = await getOptionalUser()

  if (!post) notFound()

  const baseUrl = brand.url.replace(/\/$/, '')

  const postJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt,
    dateModified: post.publishedAt,
    author: {
      '@type': 'Organization',
      name: brand.name,
    },
    publisher: {
      '@type': 'Organization',
      name: brand.name,
      logo: {
        '@type': 'ImageObject',
        url: `${baseUrl}/brand/og.png`,
      },
    },
    mainEntityOfPage: `${baseUrl}/blog/${post.slug}`,
    url: `${baseUrl}/blog/${post.slug}`,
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
        name: 'Blog',
        item: `${baseUrl}/blog`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: post.title,
        item: `${baseUrl}/blog/${post.slug}`,
      },
    ],
  }

  return (
    <div className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(postJsonLd).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, '\\u003c') }}
      />
      <PublicHeader isAuthenticated={Boolean(user)} backHref="/blog" backLabel="Voltar para o blog" />

      <main className={styles.content}>
        <PageHeader
          breadcrumb={
            <nav aria-label="Breadcrumb">
              <Link href="/">Início</Link> <span aria-hidden="true">/</span>{' '}
              <Link href="/blog">Blog</Link> <span aria-hidden="true">/</span>{' '}
              <span>{post.category}</span>
            </nav>
          }
          kicker={post.category}
          title={post.title}
          description={post.excerpt}
          meta={
            <span>
              <time dateTime={post.publishedAt}>
                {dateFormatter.format(new Date(post.publishedAt))}
              </time>{' '}
              · {post.readingMinutes} min de leitura · {post.author}
            </span>
          }
        />

        <div className={styles.layout}>
          <article className={styles.article}>
            {post.sections.map((section) => (
              <section key={section.id} id={section.id}>
                <h2>{section.title}</h2>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
                {section.bullets?.length ? (
                  <ul>
                    {section.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}

            <div className={styles.aiNote}>
              <Sparkles size={15} aria-hidden="true" />
              <p>
                Este artigo faz parte do nosso processo editorial assistido por IA. As fontes
                usadas estão listadas ao lado. Entenda o método em{' '}
                <Link href="/como-produzimos">Como produzimos</Link>.
              </p>
            </div>
          </article>

          <aside className={styles.aside}>
            <section className={styles.asideCard} aria-labelledby="toc-title">
              <span className={styles.asideTitle} id="toc-title">
                Neste artigo
              </span>
              <nav aria-label="Índice do artigo">
                {post.sections.map((section) => (
                  <a key={section.id} href={`#${section.id}`}>
                    {section.title}
                  </a>
                ))}
              </nav>
            </section>

            {post.sources.length > 0 ? (
              <section className={styles.asideCard} aria-labelledby="fontes-title">
                <span className={styles.asideTitle} id="fontes-title">
                  Fontes
                </span>
                <div className={styles.sources}>
                  {post.sources.map((source) =>
                    source.href.startsWith('/') ? (
                      <Link key={source.href} href={source.href}>
                        {source.label} <ArrowRight size={12} aria-hidden="true" />
                      </Link>
                    ) : (
                      <a key={source.href} href={source.href} target="_blank" rel="noreferrer">
                        {source.label} <ExternalLink size={12} aria-hidden="true" />
                      </a>
                    )
                  )}
                </div>
              </section>
            ) : null}

            <section className={styles.asideCta} aria-labelledby="post-cta-title">
              <span className="ds-kicker">Próximo passo</span>
              <h2 id="post-cta-title">Transforme leitura em preparação.</h2>
              <p>Escolha o concurso e veja o preparatório disponível.</p>
              <Link href="/catalogo" className="ds-button ds-button--primary ds-button--sm">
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
            <Link href="/blog">Blog</Link> · <Link href="/concursos">Concursos</Link> ·{' '}
            <Link href="/como-produzimos">Como produzimos</Link> · <Link href="/contato">Contato</Link>
          </span>
        </footer>
      </main>
    </div>
  )
}
