import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight,
  CalendarCheck,
  Check,
  Clock3,
  CreditCard,
  FileText,
  Menu,
  PlayCircle,
  RefreshCw,
  ShieldCheck,
  Video,
} from 'lucide-react'
import { brand } from '@/lib/brand'
import { getOptionalUser } from '@/lib/auth/session'
import { getCatalogExams } from '@/lib/catalog'
import { demoExams } from '@/lib/catalog-demo'
import { catalogStatusLabel } from '@/lib/catalog-types'
import { MobileMenu } from './mobile-menu'
import styles from './home.module.css'

export const metadata: Metadata = {
  title: 'Sua cadeira está esperando',
  description:
    'Preparatórios completos para concursos públicos, do edital à posse. Aulas em vídeo, materiais objetivos e um plano que cabe na sua rotina.',
  alternates: { canonical: '/' },
}

const nav = [
  { label: 'Preparatórios', href: '/catalogo' },
  { label: 'Concursos', href: '/concursos' },
  { label: 'Como funciona', href: '#como-funciona' },
  { label: 'A cadeira', href: '#a-cadeira' },
  { label: 'Sobre', href: '/sobre' },
  { label: 'Dúvidas', href: '#faq' },
]

const steps = [
  {
    title: 'Escolha seu concurso',
    text: 'Comece pelo cargo que faz sentido para a sua vida. O preparatório já vem com o edital organizado.',
  },
  {
    title: 'Receba o plano',
    text: 'Aulas e revisões na ordem certa, com uma trilha que cabe na sua rotina.',
  },
  {
    title: 'Estude com método',
    text: 'Assista, leia, revise e acompanhe o progresso. O player retoma de onde você parou.',
  },
  {
    title: 'Chegue à posse',
    text: 'Você chega na prova com direção — e começa a carreira com propósito.',
  },
]

const faqs = [
  {
    q: 'Por quanto tempo tenho acesso?',
    a: 'Por 12 meses a partir da confirmação do pagamento. Durante esse período, você pode assistir às aulas quantas vezes quiser.',
  },
  {
    q: 'Como funciona a garantia?',
    a: 'Você tem 7 dias para pedir reembolso, conforme o Código de Defesa do Consumidor. Se não for para você, devolvemos o valor.',
  },
  {
    q: 'Posso pagar com Pix?',
    a: 'Sim. Aceitamos Pix e cartão de crédito. No Pix, o desconto é aplicado automaticamente.',
  },
  {
    q: 'O conteúdo é atualizado?',
    a: 'Sim. As atualizações pós-edital estão incluídas no acesso, para você não estudar com material defasado.',
  },
  {
    q: 'Preciso ter experiência com concursos?',
    a: 'Não. O plano começa pelo edital e se adapta ao seu nível, do primeiro concurso à revisão final.',
  },
  {
    q: 'Quando recebo o acesso?',
    a: 'Imediatamente após a confirmação do pagamento. Você recebe um e-mail com as instruções e já pode começar.',
  },
]

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'EducationalOrganization',
  name: brand.name,
  url: brand.url,
  description: brand.description,
  slogan: brand.tagline,
  email: brand.supportEmail,
}

function ChairLarge({
  tone = 'light',
  animated = false,
}: {
  tone?: 'light' | 'dark'
  animated?: boolean
}) {
  const stroke = tone === 'light' ? '#f8fafc' : '#0f172a'
  return (
    <svg
      viewBox="70 30 180 240"
      className={animated ? styles.heroChair : styles.storyChair}
      aria-hidden="true"
    >
      <path
        className={animated ? styles.chairPath : undefined}
        pathLength={1}
        d="M132.5 256V106C132.5 81 117.5 64 97.5 64"
        fill="none"
        stroke={stroke}
        strokeWidth="16"
        strokeLinecap="round"
      />
      <path
        className={animated ? styles.chairPath : undefined}
        pathLength={1}
        d="M132.5 176H222.5"
        fill="none"
        stroke={stroke}
        strokeWidth="18"
        strokeLinecap="round"
      />
      <path
        className={animated ? styles.chairPath : undefined}
        pathLength={1}
        d="M222.5 176V256"
        fill="none"
        stroke={stroke}
        strokeWidth="16"
        strokeLinecap="round"
      />
      <circle
        className={animated ? styles.chairDot : undefined}
        cx="177.5"
        cy="128"
        r="21"
        fill="#f97316"
      />
    </svg>
  )
}

export default async function HomePage() {
  const [exams, user] = await Promise.all([getCatalogExams(), getOptionalUser()])
  const featuredExam = exams[0] ?? demoExams[0]!
  const compactExams = (exams.length ? exams : demoExams).slice(1, 3)
  const hasCompactPair = compactExams.length === 2

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className={styles.page}>
        <a href="#conteudo" className={styles.skipLink}>
          Pular para o conteúdo
        </a>

        <header className={styles.header}>
          <div className={styles.headerInner}>
            <Link href="/" className={styles.logo} aria-label="Futuro Servidor — início">
              <Image
                src="/brand/logo-dark.svg"
                alt="Futuro Servidor"
                width={220}
                height={62}
                priority
              />
            </Link>

            <nav className={styles.nav} aria-label="Navegação principal">
              {nav.map((item) => (
                <Link key={item.href} href={item.href} className={styles.navLink}>
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className={styles.headerActions}>
              <Link href={user ? '/app' : '/entrar'} className={styles.loginLink}>
                {user ? 'Minha área' : 'Entrar'}
              </Link>
              <Link
                href={user ? '/app' : '/catalogo'}
                className={`${styles.primaryButton} ${styles.headerCta}`}
              >
                {user ? 'Continuar estudando' : 'Começar agora'}{' '}
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>

            <MobileMenu className={styles.mobileMenu}>
              <summary className={styles.mobileSummary}>
                <Menu size={16} aria-hidden="true" /> Menu
              </summary>
              <div className={styles.mobilePanel}>
                {nav.map((item) => (
                  <Link key={item.href} href={item.href} className={styles.mobileLink}>
                    {item.label}
                  </Link>
                ))}
                <div className={styles.mobileDivider} />
                <Link href={user ? '/app' : '/entrar'} className={styles.mobileLink}>
                  {user ? 'Minha área' : 'Entrar'}
                </Link>
                <Link href={user ? '/app' : '/catalogo'} className={styles.mobileCta}>
                  {user ? 'Continuar estudando' : 'Começar agora'}
                </Link>
              </div>
            </MobileMenu>
          </div>
        </header>

        <main id="conteudo">
          <section className={styles.hero} aria-labelledby="hero-title">
            <div className={styles.heroInner}>
              <div className={styles.heroCopy}>
                <span className={styles.kicker}>A escola de quem vai servir</span>
                <h1 id="hero-title" className={styles.heroTitle}>
                  Sua cadeira
                  <br />
                  está esperando<span className={styles.titleDot}>.</span>
                </h1>
                <p className={styles.heroLead}>
                  Preparatórios completos para concursos públicos, do edital à posse. Aulas em
                  vídeo, materiais objetivos e um plano que cabe na sua rotina.
                </p>
                <div className={styles.heroActions}>
                  <Link href="/catalogo" className={styles.primaryButton}>
                    Ver preparatórios <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                  <Link href="#como-funciona" className={styles.secondaryButton}>
                    Como funciona
                  </Link>
                </div>
                <div className={styles.heroNote}>
                  <span>
                    <Clock3 size={13} aria-hidden="true" /> Acesso por 12 meses
                  </span>
                  <span>
                    <ShieldCheck size={13} aria-hidden="true" /> Garantia de 7 dias
                  </span>
                  <span>
                    <CreditCard size={13} aria-hidden="true" /> Pix ou cartão
                  </span>
                </div>
              </div>

              <div className={styles.heroVisual}>
                <div className={styles.heroPanel}>
                  <ChairLarge tone="light" animated />
                  <span className={styles.heroCaption}>A cadeira é sua.</span>
                </div>
              </div>
            </div>
          </section>

          <section className={styles.trustStrip} aria-label="O que está incluído">
            <div className={styles.trustInner}>
              <div className={styles.trustItem}>
                <Video size={15} aria-hidden="true" /> Aulas em vídeo
              </div>
              <div className={styles.trustItem}>
                <CalendarCheck size={15} aria-hidden="true" /> Plano de estudos por edital
              </div>
              <div className={styles.trustItem}>
                <PlayCircle size={15} aria-hidden="true" /> Progresso e retomada
              </div>
              <div className={styles.trustItem}>
                <RefreshCw size={15} aria-hidden="true" /> Atualizações pós-edital
              </div>
            </div>
          </section>

          <section id="preparatorios" className={`${styles.section} ${styles.sectionPaper}`} aria-labelledby="cursos-title">
            <div className={styles.sectionInner}>
              <div className={styles.sectionHeader}>
                <span className={styles.kicker}>Preparatórios</span>
                <h2 id="cursos-title" className={styles.sectionTitle}>
                  Um plano para cada cadeira.
                </h2>
                <p className={styles.sectionLead}>
                  Escolha o concurso que vai mudar a sua carreira. O preparatório já vem com
                  aulas, materiais e um caminho claro até a prova.
                </p>
              </div>

              <div
                className={`${styles.courseGrid} ${hasCompactPair ? '' : styles.courseGridStacked}`}
              >
                <article className={`${styles.courseCard} ${styles.courseFeatured}`}>
                  <Image
                    src="/brand/mark-dark.svg"
                    alt=""
                    width={120}
                    height={120}
                    className={styles.courseWatermark}
                  />
                  <div>
                    <div className={styles.courseTop}>
                      <span className={styles.courseStatus}>{catalogStatusLabel(featuredExam.status)}</span>
                      <span className={styles.courseBoard}>{featuredExam.board}</span>
                    </div>
                    <p className={styles.courseCategory}>{featuredExam.category} · Preparatório completo</p>
                    <h3 className={styles.courseTitle}>{featuredExam.title}</h3>
                    <p className={styles.courseRole}>{featuredExam.role}</p>
                    <div className={styles.courseSalary}>
                      <span>Remuneração</span>
                      <strong>{featuredExam.salary}</strong>
                    </div>
                    <div className={styles.courseMetrics}>
                      <span>
                        <Video size={13} aria-hidden="true" /> {featuredExam.hours}h de vídeo
                      </span>
                      {featuredExam.pdfs > 0 ? (
                        <span>
                          <FileText size={13} aria-hidden="true" /> {featuredExam.pdfs} PDFs
                        </span>
                      ) : null}
                    </div>
                    <ul className={styles.courseIncludes}>
                      {featuredExam.includes.map((item) => (
                        <li key={item}>
                          <Check size={13} aria-hidden="true" /> {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className={styles.courseFooter}>
                    <div className={styles.coursePrice}>
                      <span>À vista no Pix</span>
                      <strong>{featuredExam.price}</strong>
                      <small>ou {featuredExam.installment}</small>
                    </div>
                    <Link href="/catalogo" className={styles.courseButton}>
                      Ver preparatório <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  </div>
                </article>

                {compactExams.map((exam) => (
                  <article key={exam.title} className={`${styles.courseCard} ${styles.courseCompact}`}>
                    <div className={styles.courseTop}>
                      <span className={styles.courseStatus}>{catalogStatusLabel(exam.status)}</span>
                      <span className={styles.courseBoard}>{exam.board}</span>
                    </div>
                    <div>
                      <p className={styles.courseCategory}>{exam.category}</p>
                      <h3 className={styles.courseTitle}>{exam.title}</h3>
                      <p className={styles.courseRole}>{exam.role}</p>
                    </div>
                    <div className={styles.courseSalary}>
                      <strong>{exam.salary}</strong>
                    </div>
                    <div className={styles.courseMetrics}>
                      <span>
                        <Video size={12} aria-hidden="true" /> {exam.hours}h
                        {exam.pdfs > 0 ? ` · ${exam.pdfs} PDFs` : ''}
                      </span>
                    </div>
                    <div className={styles.courseFooter}>
                      <div className={styles.coursePrice}>
                        <span>À vista no Pix</span>
                        <strong>{exam.price}</strong>
                        <small>ou {exam.installment}</small>
                      </div>
                      <Link href="/catalogo" className={styles.courseButton}>
                        Ver pacote <ArrowRight size={13} aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>

              <div className={styles.courseAll}>
                <Link href="/catalogo">
                  Ver todos os preparatórios <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </section>

          <section id="como-funciona" className={`${styles.section} ${styles.sectionDark}`} aria-labelledby="como-title">
            <div className={styles.sectionInner}>
              <div className={styles.sectionHeader}>
                <span className={styles.kicker}>Como funciona</span>
                <h2 id="como-title" className={styles.sectionTitle}>
                  Do edital à posse, sem atalhos.
                </h2>
                <p className={styles.sectionLead}>
                  Você não precisa adivinhar o próximo passo. A plataforma organiza o caminho e
                  mostra o que estudar, em que ordem e como medir o progresso.
                </p>
              </div>

              <div className={styles.steps}>
                {steps.map((step, index) => (
                  <div key={step.title} className={styles.step}>
                    {index === steps.length - 1 ? (
                      <div className={styles.stepChair}>
                        <ChairLarge tone="light" />
                      </div>
                    ) : (
                      <div className={styles.stepNumber}>0{index + 1}</div>
                    )}
                    <h3 className={styles.stepTitle}>{step.title}</h3>
                    <p className={styles.stepText}>{step.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section id="a-cadeira" className={`${styles.section} ${styles.sectionPaper}`} aria-labelledby="cadeira-title">
            <div className={`${styles.sectionInner} ${styles.storyInner}`}>
              <div className={styles.storyChairWrap}>
                <ChairLarge tone="dark" />
                <span className={styles.storyChairCaption}>A cadeira é sua.</span>
              </div>
              <div>
                <span className={styles.kicker}>A cadeira</span>
                <h2 id="cadeira-title" className={styles.sectionTitle}>
                  Não é só uma aprovação. É o seu lugar.
                </h2>
                <blockquote className={styles.storyQuote}>
                  “Você não está estudando para uma prova. Está se preparando para servir.”
                </blockquote>
                <p className={styles.storyText}>
                  A cadeira é o cargo que você quer. O ponto laranja é você. O Futuro Servidor
                  existe para encurtar a distância entre os dois — com conteúdo sério, método e
                  uma comunidade que leva o serviço público a sério.
                </p>
                <div className={styles.principles}>
                  <div className={styles.principle}>
                    <strong>Direção</strong>
                    <span>Clareza do edital ao próximo passo.</span>
                  </div>
                  <div className={styles.principle}>
                    <strong>Constância</strong>
                    <span>Um método que cabe na vida real.</span>
                  </div>
                  <div className={styles.principle}>
                    <strong>Serviço</strong>
                    <span>Aprovação com propósito público.</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section id="faq" className={`${styles.section} ${styles.sectionWhite}`} aria-labelledby="faq-title">
            <div className={`${styles.sectionInner} ${styles.faqInner}`}>
              <div className={styles.faqIntro}>
                <span className={styles.kicker}>Dúvidas</span>
                <h2 id="faq-title" className={styles.sectionTitle}>
                  Antes de começar.
                </h2>
                <p className={styles.sectionLead}>
                  Se ficar qualquer dúvida, fale com a gente em{' '}
                  <a href={`mailto:${brand.supportEmail}`} className={styles.inlineLink}>
                    {brand.supportEmail}
                  </a>
                  .
                </p>
              </div>

              <div className={styles.faqList}>
                {faqs.map((faq) => (
                  <details key={faq.q} className={styles.faqItem}>
                    <summary className={styles.faqQuestion}>
                      {faq.q}
                      <span className={styles.faqIcon} aria-hidden="true">
                        +
                      </span>
                    </summary>
                    <p className={styles.faqAnswer}>{faq.a}</p>
                  </details>
                ))}
                <Link href="/faq" className={styles.faqAllLink}>
                  Ver todas as perguntas <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </section>

          <section className={styles.finalCta} aria-labelledby="final-title">
            <div className={styles.finalInner}>
              <div className={styles.finalChair}>
                <ChairLarge tone="light" />
              </div>
              <span className={styles.finalKicker}>A aprovação é o começo.</span>
              <h2 id="final-title" className={styles.finalTitle}>
                A cadeira é sua.
              </h2>
              <p className={styles.finalLead}>
                Comece pelo preparatório do concurso que vai mudar a sua carreira. O resto, a
                gente organiza com você.
              </p>
              <Link href="/catalogo" className={styles.primaryButton}>
                Ver preparatórios <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <span className={styles.finalNote}>Acesso por 12 meses · Garantia de 7 dias</span>
            </div>
          </section>
        </main>

        <footer className={styles.footer}>
          <div className={styles.footerInner}>
            <div className={styles.footerBrand}>
              <Image
                src="/brand/logo-dark.svg"
                alt="Futuro Servidor"
                width={220}
                height={62}
              />
              <p>
                Preparação para concursos públicos com método, conteúdo sério e uma comunidade
                que leva o serviço público a sério.
              </p>
              <a href={`mailto:${brand.supportEmail}`}>{brand.supportEmail}</a>
            </div>

            <div className={styles.footerColumns}>
              <div className={styles.footerColumn}>
                <strong>Estudar</strong>
                <Link href="/catalogo">Preparatórios</Link>
                <Link href="/concursos">Concursos</Link>
                <Link href="/blog">Blog</Link>
                <Link href="/#como-funciona">Como funciona</Link>
                <Link href="/#a-cadeira">A cadeira</Link>
                <Link href="/faq">Dúvidas</Link>
              </div>
              <div className={styles.footerColumn}>
                <strong>Institucional</strong>
                <Link href="/sobre">Sobre</Link>
                <Link href="/depoimentos">Depoimentos</Link>
                <Link href="/como-produzimos">Como produzimos</Link>
                <Link href="/ajuda">Ajuda</Link>
                <Link href="/contato">Contato</Link>
                <Link href="/termos">Termos de uso</Link>
                <Link href="/privacidade">Privacidade</Link>
              </div>
              <div className={styles.footerColumn}>
                <strong>Acesso</strong>
                {user ? (
                  <>
                    <Link href="/app">Minha área</Link>
                    <Link href="/app/perfil">Meu perfil</Link>
                  </>
                ) : (
                  <>
                    <Link href="/entrar">Entrar</Link>
                    <Link href="/criar-conta">Criar conta</Link>
                  </>
                )}
              </div>
            </div>
          </div>
          <div className={styles.footerBottom}>
            <span>© 2026 Futuro Servidor. Escola de concursos.</span>
            <span>Feito para quem vai servir.</span>
          </div>
        </footer>
      </div>
    </>
  )
}
