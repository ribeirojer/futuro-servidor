import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Check, FileText, Mic2, ScanSearch, Sparkles, Workflow } from 'lucide-react'
import { PageHeader } from '@/components/patterns/page-header'
import { SectionHeader } from '@/components/patterns/section-header'
import { PublicHeader } from '@/components/public-header'
import { getOptionalUser } from '@/lib/auth/session'
import { brand } from '@/lib/brand'
import styles from './como-produzimos.module.css'

export const metadata: Metadata = {
  title: 'Como produzimos o conteúdo',
  description:
    'Curadoria de fontes, roteiro assistido por IA, revisão técnica, voz, slides e publicação: entenda o pipeline editorial do Futuro Servidor.',
  alternates: { canonical: '/como-produzimos' },
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName: brand.name,
    title: 'Como produzimos o conteúdo — Futuro Servidor',
    description:
      'O método por trás das aulas: curadoria, IA, revisão humana e produção de vídeo.',
    url: '/como-produzimos',
    images: [
      {
        url: '/brand/og.png',
        width: 1200,
        height: 630,
        alt: 'Como produzimos o conteúdo — Futuro Servidor',
      },
    ],
  },
}

const steps = [
  {
    icon: ScanSearch,
    title: 'Curadoria da fonte',
    text: 'Escolhemos o recorte do edital, a lei e o material de referência. A IA não decide o que é relevante nem o que é verdadeiro.',
  },
  {
    icon: Sparkles,
    title: 'Roteiro assistido',
    text: 'O roteiro nasce em Markdown, com cenas curtas, slide, narração e fonte. Quando falta base, entra uma pendência de verificação, não uma suposição.',
  },
  {
    icon: FileText,
    title: 'Revisão técnica',
    text: 'Uma pessoa confere prazos, competências, exceções e o padrão de cobrança da banca antes de aprovar o roteiro.',
  },
  {
    icon: Mic2,
    title: 'Voz e slides',
    text: 'Depois da aprovação, o texto é normalizado para fala, o áudio é gerado por TTS e os slides seguem a identidade visual do Futuro Servidor.',
  },
  {
    icon: Workflow,
    title: 'Montagem e QA',
    text: 'Vídeo, legenda e materiais passam por conferência técnica. A publicação no Cloudflare Stream exige o estado aprovado.',
  },
]

const aiDoes = [
  'Acelera rascunhos e variações de roteiro.',
  'Ajuda a transformar texto em fala.',
  'Gera áudio e slides a partir de um roteiro aprovado.',
  'Automatiza montagem, cache e QA de mídia.',
]

const humanDoes = [
  'Escolhe a fonte e o recorte do edital.',
  'Confere lei, prazo, exceção e entendimento da banca.',
  'Aprova o roteiro antes da voz.',
  'Ouve o áudio e faz o spot-check da publicação.',
]

export default async function HowWeProducePage() {
  const user = await getOptionalUser()
  const baseUrl = brand.url.replace(/\/$/, '')

  const pageJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: 'Como produzimos o conteúdo',
    url: `${baseUrl}/como-produzimos`,
    description:
      'Pipeline editorial do Futuro Servidor: curadoria de fontes, roteiro assistido por IA, revisão técnica e produção de vídeo.',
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
        name: 'Como produzimos',
        item: `${baseUrl}/como-produzimos`,
      },
    ],
  }

  return (
    <div className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pageJsonLd).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, '\\u003c') }}
      />
      <PublicHeader isAuthenticated={Boolean(user)} backHref="/" backLabel="Voltar para a home" />

      <main className={styles.content}>
        <PageHeader
          kicker="Bastidores"
          title="Como o conteúdo é produzido."
          description="Um pipeline editorial combina curadoria de fontes, roteiro assistido por IA, revisão técnica e produção de vídeo. A IA acelera; a decisão sobre o que é verdadeiro continua humana."
          meta={<span>Curadoria, IA e revisão</span>}
          actions={
            <Link href="/blog" className="ds-button ds-button--secondary">
              Ler o blog
            </Link>
          }
        />

        <section className={styles.intro} aria-label="Princípio editorial">
          <p>
            O Futuro Servidor não monta uma vitrine de professores. O conteúdo é produzido
            como um processo editorial: a fonte vem antes do modelo, o roteiro é uma unidade
            revisável e a publicação tem portões explícitos.
          </p>
          <p>
            Isso permite corrigir uma aula quando a lei muda, manter rastreabilidade entre fala
            e referência e evitar que uma resposta plausível seja confundida com conteúdo
            verificado.
          </p>
        </section>

        <section className={styles.section} aria-label="Etapas de produção">
          <SectionHeader
            kicker="O caminho de uma aula"
            title="Da fonte ao vídeo."
            description="Cinco etapas, com automação onde ela ajuda e revisão onde o erro custa caro."
          />

          <ol className={styles.steps}>
            {steps.map((step, index) => {
              const Icon = step.icon
              return (
                <li key={step.title} className={styles.step}>
                  <span className={styles.stepNumber} aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className={styles.stepIcon}>
                    <Icon size={17} aria-hidden="true" />
                  </span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </li>
              )
            })}
          </ol>
        </section>

        <section className={styles.section} aria-label="Divisão de responsabilidades">
          <SectionHeader
            kicker="Divisão de trabalho"
            title="O que a IA faz e o que não delegamos."
            description="Automação de produção não é terceirização de julgamento."
          />

          <div className={styles.split}>
            <article className={styles.splitCard}>
              <span className={styles.splitLabel}>A IA acelera</span>
              <ul>
                {aiDoes.map((item) => (
                  <li key={item}>
                    <Sparkles size={14} aria-hidden="true" /> {item}
                  </li>
                ))}
              </ul>
            </article>

            <article className={styles.splitCard}>
              <span className={styles.splitLabel}>A revisão humana decide</span>
              <ul>
                {humanDoes.map((item) => (
                  <li key={item}>
                    <Check size={14} aria-hidden="true" /> {item}
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </section>

        <section className={styles.transparency} aria-label="Transparência">
          <div>
            <span className="ds-kicker">Transparência</span>
            <h2>Sem professor inventado. Sem depoimento inventado.</h2>
            <p>
              Também não criamos professores, aprovados ou depoimentos fictícios para dar
              autoridade ao produto. A confiança que buscamos vem da fonte, do método e da
              possibilidade de conferir o que foi publicado.
            </p>
            <p>
              O pipeline está em implementação. O piloto local valida voz, slide e montagem;
              a publicação em escala depende dos portões de revisão e QA descritos no processo.
            </p>
          </div>
          <div className={styles.transparencyActions}>
            <Link
              href="/blog/como-produzimos-aulas-com-ia"
              className="ds-button ds-button--secondary ds-button--sm"
            >
              Ler o artigo dos bastidores <ArrowRight size={14} aria-hidden="true" />
            </Link>
            <Link href="/catalogo" className="ds-button ds-button--primary ds-button--sm">
              Ver preparatórios <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </section>

        <footer className={styles.footer}>
          <span>
            {brand.name} · {brand.descriptor}
          </span>
          <span>
            <Link href="/blog">Blog</Link> · <Link href="/sobre">Sobre</Link> ·{' '}
            <Link href="/faq">FAQ</Link> · <Link href="/contato">Contato</Link>
          </span>
        </footer>
      </main>
    </div>
  )
}
