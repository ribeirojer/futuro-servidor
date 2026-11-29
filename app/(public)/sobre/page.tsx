import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, BookOpen, Check, ExternalLink, Target, Users } from 'lucide-react'
import { PageHeader } from '@/components/patterns/page-header'
import { SectionHeader } from '@/components/patterns/section-header'
import { PublicHeader } from '@/components/public-header'
import { getOptionalUser } from '@/lib/auth/session'
import { brand } from '@/lib/brand'
import styles from './sobre.module.css'

export const metadata: Metadata = {
  title: 'Sobre o Futuro Servidor',
  description:
    'A história, os princípios e o método do Futuro Servidor, escola de concursos criada por Eduardo Ribeiro.',
  alternates: { canonical: '/sobre' },
}

const principles = [
  {
    icon: Target,
    title: 'Método antes de volume',
    text: 'Não acreditamos em empilhar horas. Acreditamos em saber o que estudar, em qual ordem e por quê.',
  },
  {
    icon: BookOpen,
    title: 'Clareza antes de promessa',
    text: 'O aluno deve entender o edital, o caminho e o próprio progresso sem depender de discurso motivacional.',
  },
  {
    icon: Users,
    title: 'Carreira antes de aprovação',
    text: 'A aprovação abre a porta. O trabalho é preparar alguém para servir com repertório e responsabilidade.',
  },
]

export default async function AboutPage() {
  const user = await getOptionalUser()

  return (
    <div className={styles.page}>
      <PublicHeader isAuthenticated={Boolean(user)} backHref="/" backLabel="Voltar para a home" />
      <main className={styles.content}>
        <PageHeader
          kicker="Sobre o Futuro Servidor"
          title="A aprovação é o começo."
          description="Uma escola de concursos feita para quem quer estudar com direção, entender o próprio avanço e chegar preparado para servir."
          meta={<span>Fundado por Eduardo Ribeiro</span>}
        />

        <section className={styles.founder} aria-labelledby="fundador-title">
          <Image
            src="/brand/eduardo-ribeiro.webp"
            alt="Eduardo Ribeiro, fundador do Futuro Servidor"
            width={200}
            height={200}
            className={styles.founderPhoto}
          />
          <div className={styles.founderBody}>
            <span className="ds-kicker">Nota do fundador</span>
            <h2 id="fundador-title" className={styles.quote}>
              “Criei o Futuro Servidor porque a preparação para concursos ainda é tratada como um
              mercado de promessas. Quero um lugar em que o aluno saiba exatamente o que estudar,
              por que estudar e como medir o próprio avanço.”
            </h2>
            <div className={styles.founderCite}>
              <strong>Eduardo Ribeiro</strong>
              <span>Fundador e desenvolvedor</span>
              <a
                href="https://github.com/ribeirojer"
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub de Eduardo Ribeiro"
              >
                <ExternalLink size={13} aria-hidden="true" /> GitHub · ribeirojer
              </a>
            </div>
          </div>
        </section>

        <section className={styles.manifesto}>
          <div>
            <SectionHeader
              kicker="Por que existimos"
              title="Estudar não precisa ser um ato de fé."
              description="A preparação para concursos virou um mercado de aulas infinitas, promessas de aprovação e conteúdo sem prioridade. O Futuro Servidor nasceu para organizar o caminho."
            />
          </div>
          <div className={styles.manifestoText}>
            <p>
              Um concurseiro não precisa de mais um lugar para assistir vídeos. Precisa saber
              onde está, o que falta e qual é o próximo passo. Precisa de material confiável,
              ordem e a tranquilidade de que o esforço está sendo aplicado no lugar certo.
            </p>
            <p>
              Nossa proposta é simples: conteúdo sério, uma trilha clara e progresso visível.
              Do edital à posse, o aluno deve conseguir explicar por que está estudando aquilo
              naquele dia.
            </p>
          </div>
        </section>

        <section className={styles.principles} aria-label="Princípios do Futuro Servidor">
          {principles.map((principle) => {
            const Icon = principle.icon
            return (
              <article key={principle.title} className={styles.principle}>
                <span className={styles.principleIcon}>
                  <Icon size={18} aria-hidden="true" />
                </span>
                <h3>{principle.title}</h3>
                <p>{principle.text}</p>
              </article>
            )
          })}
        </section>

        <section className={styles.method} aria-labelledby="metodo-title">
          <SectionHeader
            kicker="Como pensamos"
            title="Do primeiro clique à posse."
            description="O produto é desenhado para reduzir dúvida, não para aumentar dependência."
          />
          <ul className={styles.methodList}>
            <li>
              <Check size={15} aria-hidden="true" /> Um catálogo com informação suficiente para
              escolher sem abrir dez abas.
            </li>
            <li>
              <Check size={15} aria-hidden="true" /> Uma área do aluno que mostra o que foi feito
              e o que vem depois.
            </li>
            <li>
              <Check size={15} aria-hidden="true" /> Uma aula com player, materiais e currículo no
              mesmo lugar.
            </li>
            <li>
              <Check size={15} aria-hidden="true" /> Suporte acessível, termos claros e privacidade
              tratada com seriedade.
            </li>
          </ul>
        </section>

        <section className={styles.cta}>
          <div>
            <span className="ds-kicker">Próximo passo</span>
            <h2>Encontre a sua cadeira.</h2>
            <p>Escolha o preparatório do concurso que faz sentido para a sua vida.</p>
          </div>
          <div className={styles.ctaActions}>
            <Link href="/catalogo" className="ds-button ds-button--primary">
              Ver preparatórios <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <Link href="/contato" className="ds-button ds-button--secondary">
              Falar com a gente
            </Link>
          </div>
        </section>

        <footer className={styles.footer}>
          <span>
            {brand.name} · {brand.descriptor}
          </span>
          <span>
            <Link href="/ajuda">Ajuda</Link> · <Link href="/faq">FAQ</Link> ·{' '}
            <Link href="/termos">Termos</Link> · <Link href="/privacidade">Privacidade</Link>
          </span>
        </footer>
      </main>
    </div>
  )
}
