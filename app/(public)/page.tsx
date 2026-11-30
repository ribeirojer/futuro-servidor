import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight,
  BookOpen,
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
    'Preparatórios para concursos públicos organizados pelo edital, com aulas em vídeo, materiais e uma trilha para acompanhar sua evolução até a prova.',
  alternates: { canonical: '/' },
}

const nav = [
  { label: 'Preparatórios', href: '/catalogo' },
  { label: 'Concursos', href: '/concursos' },
  { label: 'Como funciona', href: '#como-funciona' },
  { label: 'Sobre', href: '/sobre' },
  { label: 'Dúvidas', href: '#faq' },
]

const heroMethod = [
  'Edital organizado',
  'Plano de estudos',
  'Aulas e revisão',
  'Progresso',
]

const steps = [
  {
    label: 'Direção',
    title: 'Escolha seu concurso',
    text: 'Comece pelo cargo que você quer. O preparatório já nasce do edital e da banca.',
  },
  {
    label: 'Planejamento',
    title: 'Receba o plano',
    text: 'Disciplinas, aulas e materiais na ordem certa, para não perder tempo decidindo o que estudar.',
  },
  {
    label: 'Preparação',
    title: 'Estude com método',
    text: 'Avance pelas aulas, retome de onde parou e acompanhe o progresso.',
  },
  {
    label: 'Objetivo',
    title: 'Chegue à posse',
    text: 'Você chega na prova sabendo o que estudou, o que revisou e onde precisa melhorar.',
  },
]

const faqs = [
  {
    q: 'Como o preparatório é organizado?',
    a: 'O conteúdo parte do edital do concurso: disciplinas, aulas e materiais são organizados em uma sequência para você saber o que estudar e qual é o próximo passo.',
  },
  {
    q: 'O que está incluído na compra?',
    a: 'Aulas em vídeo, materiais de apoio e atualizações previstas na descrição do preparatório, pelo período de acesso informado. Conteúdos em produção são liberados conforme o cronograma do curso.',
  },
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
    a: 'As atualizações previstas no preparatório estão incluídas no acesso. O que já está disponível e o que está em produção aparece descrito no curso antes da compra.',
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
  const accessMonths = Math.max(1, Math.round(featuredExam.accessDays / 30))
  const previewModules = (
    featuredExam.subjects.length
      ? featuredExam.subjects
      : ['Conteúdo organizado por disciplina', 'Aulas em vídeo', 'Materiais de apoio', 'Revisão']
  ).slice(0, 4)
  const nextModule = previewModules[1] ?? previewModules[0]
  const hasPendingContent = featuredExam.includes.some((item) =>
    /produção|lotes|previsto|cronograma/i.test(item)
  )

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
                  Você não precisa descobrir sozinho o que estudar. Um preparatório organizado
                  pelo edital, com aulas, materiais e uma trilha para acompanhar sua evolução até a
                  prova.
                </p>
                <ol className={styles.heroMethod} aria-label="O caminho da preparação">
                  {heroMethod.map((item, index) => (
                    <li key={item} className={styles.heroMethodItem}>
                      <span className={styles.heroMethodDot} aria-hidden="true" />
                      {item}
                      {index < heroMethod.length - 1 ? (
                        <ArrowRight
                          size={12}
                          className={styles.heroMethodArrow}
                          aria-hidden="true"
                        />
                      ) : null}
                    </li>
                  ))}
                </ol>
                <div className={styles.heroActions}>
                  <Link href="/catalogo" className={styles.primaryButton}>
                    Ver preparatórios <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                  <Link href="#como-funciona" className={styles.secondaryButton}>
                    Conhecer o método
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
                    <p className={styles.coursePitch}>
                      Uma trilha organizada por disciplinas, do edital à revisão.
                    </p>
                    {featuredExam.salary !== 'A definir' ? (
                      <div className={styles.courseSalary}>
                        <span>Remuneração</span>
                        <strong>{featuredExam.salary}</strong>
                      </div>
                    ) : null}
                    <div className={styles.courseMetrics}>
                      <span>
                        <Video size={13} aria-hidden="true" /> {featuredExam.hours}h de vídeo
                      </span>
                      {featuredExam.pdfs > 0 ? (
                        <span>
                          <FileText size={13} aria-hidden="true" /> {featuredExam.pdfs} PDFs
                        </span>
                      ) : null}
                      <span>
                        <CalendarCheck size={13} aria-hidden="true" /> {accessMonths} meses de
                        acesso
                      </span>
                    </div>
                    <div className={styles.courseIncludesBlock}>
                      <span className={styles.courseIncludesLabel}>Incluído no preparatório</span>
                      <ul className={styles.courseIncludes}>
                        {featuredExam.includes.map((item) => (
                          <li key={item}>
                            <Check size={13} aria-hidden="true" /> {item}
                          </li>
                        ))}
                      </ul>
                      {hasPendingContent ? (
                        <p className={styles.courseAvailability}>
                          <Clock3 size={12} aria-hidden="true" />
                          Conteúdos em produção são liberados conforme o cronograma do
                          preparatório.
                        </p>
                      ) : null}
                    </div>
                  </div>
                  <div className={styles.courseFooter}>
                    <div className={styles.coursePrice}>
                      <span>À vista no Pix</span>
                      <strong>{featuredExam.price}</strong>
                      <small>ou {featuredExam.installment}</small>
                    </div>
                    <Link
                      href={`/concursos/${featuredExam.slug}`}
                      className={styles.courseButton}
                    >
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
                    {exam.salary !== 'A definir' ? (
                      <div className={styles.courseSalary}>
                        <strong>{exam.salary}</strong>
                      </div>
                    ) : null}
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
                      <Link href={`/concursos/${exam.slug}`} className={styles.courseButton}>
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

          <section
            id="por-dentro"
            className={`${styles.section} ${styles.sectionWhite}`}
            aria-labelledby="por-dentro-title"
          >
            <div className={styles.sectionInner}>
              <div className={styles.sectionHeader}>
                <span className={styles.kicker}>Por dentro</span>
                <h2 id="por-dentro-title" className={styles.sectionTitle}>
                  Você sempre sabe o que estudar a seguir.
                </h2>
                <p className={styles.sectionLead}>
                  O edital deixa de ser uma lista interminável. Ele vira uma trilha com aulas,
                  progresso e um próximo passo claro.
                </p>
              </div>

              <div className={styles.demoLayout}>
                <div>
                  <div
                    className={styles.demoWindow}
                    role="img"
                    aria-label={`Prévia ilustrativa da plataforma com progresso de 32%, próxima aula de ${nextModule} e uma trilha de módulos do preparatório ${featuredExam.title}.`}
                  >
                    <div className={styles.demoChrome}>
                      <span className={styles.demoDots} aria-hidden="true">
                        <i />
                        <i />
                        <i />
                      </span>
                      <span className={styles.demoChromeTitle}>
                        Futuro Servidor · Minha área
                      </span>
                      <span className={styles.demoChromeTag}>Prévia</span>
                    </div>
                    <div className={styles.demoBody}>
                      <div className={styles.demoTop}>
                        <div>
                          <span className={styles.demoEyebrow}>Seu preparatório</span>
                          <strong className={styles.demoCourse}>{featuredExam.title}</strong>
                          <span className={styles.demoRole}>{featuredExam.role}</span>
                        </div>
                        <div className={styles.demoProgress}>
                          <div className={styles.demoProgressTop}>
                            <span>Progresso geral</span>
                            <strong>32%</strong>
                          </div>
                          <div className={styles.demoTrack} aria-hidden="true">
                            <span />
                          </div>
                          <small>Exemplo de progresso</small>
                        </div>
                      </div>

                      <div className={styles.demoNext}>
                        <span className={styles.demoNextIcon} aria-hidden="true">
                          <PlayCircle size={15} />
                        </span>
                        <div className={styles.demoNextBody}>
                          <span>Próxima aula</span>
                          <strong>{nextModule}</strong>
                          <small>Retome de onde parou</small>
                        </div>
                        <span className={styles.demoNextAction}>Continuar</span>
                      </div>

                      <ul className={styles.demoModules}>
                        {previewModules.map((subject, index) => {
                          const state =
                            index === 0 && previewModules.length > 1
                              ? 'done'
                              : index <= 1
                                ? 'current'
                                : 'next'

                          return (
                            <li
                              key={`${subject}-${index}`}
                              className={styles.demoModule}
                              data-state={state}
                            >
                              <span className={styles.demoModuleIndex} aria-hidden="true">
                                {state === 'done' ? <Check size={11} /> : `0${index + 1}`}
                              </span>
                              <span className={styles.demoModuleName}>{subject}</span>
                              <span className={styles.demoModuleState}>
                                {state === 'done'
                                  ? 'Concluído'
                                  : state === 'current'
                                    ? 'Em andamento'
                                    : 'A seguir'}
                              </span>
                            </li>
                          )
                        })}
                      </ul>
                    </div>
                  </div>
                  <p className={styles.demoDisclaimer}>
                    <Clock3 size={12} aria-hidden="true" /> Prévia ilustrativa. Na plataforma, o
                    progresso é o seu.
                  </p>
                </div>

                <div className={styles.demoCopy}>
                  <h3 className={styles.demoCopyTitle}>Uma trilha, não uma pilha de aulas.</h3>
                  <p className={styles.demoCopyText}>
                    O preparatório organiza disciplinas, aulas e materiais na ordem do edital.
                    Você abre a plataforma e vê onde está e qual é o próximo passo.
                  </p>
                  <ul className={styles.demoPoints}>
                    <li>
                      <Check size={14} aria-hidden="true" /> Disciplinas e aulas na ordem do
                      edital.
                    </li>
                    <li>
                      <Check size={14} aria-hidden="true" /> Progresso por aula, com retomada de
                      onde parou.
                    </li>
                    <li>
                      <Check size={14} aria-hidden="true" /> Próxima atividade sempre visível.
                    </li>
                  </ul>
                  <Link
                    href={`/concursos/${featuredExam.slug}`}
                    className={`${styles.textLink} ${styles.demoCopyLink}`}
                  >
                    Ver o preparatório <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </div>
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
                    <span className={styles.stepLabel}>{step.label}</span>
                    <h3 className={styles.stepTitle}>{step.title}</h3>
                    <p className={styles.stepText}>{step.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section
            id="confianca"
            className={`${styles.section} ${styles.sectionWhite}`}
            aria-labelledby="confianca-title"
          >
            <div className={styles.sectionInner}>
              <div className={styles.sectionHeader}>
                <span className={styles.kicker}>Por que o Futuro Servidor</span>
                <h2 id="confianca-title" className={styles.sectionTitle}>
                  Preparação séria se prova com o que está à vista.
                </h2>
                <p className={styles.sectionLead}>
                  Sem prometer aprovação. Mostramos o conteúdo, o método e as condições antes de
                  você comprar.
                </p>
              </div>

              <div className={styles.trustGrid}>
                <article className={styles.trustCard}>
                  <span className={styles.trustIcon} aria-hidden="true">
                    <BookOpen size={18} />
                  </span>
                  <h3>Organizado pelo edital</h3>
                  <p>
                    A trilha parte do conteúdo cobrado pela banca, não de uma pasta de aulas
                    soltas.
                  </p>
                  <Link href="/catalogo" className={styles.textLink}>
                    Ver preparatórios <ArrowRight size={13} aria-hidden="true" />
                  </Link>
                </article>
                <article className={styles.trustCard}>
                  <span className={styles.trustIcon} aria-hidden="true">
                    <PlayCircle size={18} />
                  </span>
                  <h3>Conteúdo à vista</h3>
                  <p>
                    A estrutura do curso, os materiais previstos e uma prévia da plataforma
                    aparecem antes da compra.
                  </p>
                  <Link href="#por-dentro" className={styles.textLink}>
                    Por dentro da plataforma <ArrowRight size={13} aria-hidden="true" />
                  </Link>
                </article>
                <article className={styles.trustCard}>
                  <span className={styles.trustIcon} aria-hidden="true">
                    <RefreshCw size={18} />
                  </span>
                  <h3>Atualizações transparentes</h3>
                  <p>
                    O que está disponível e o que está em produção aparece descrito no
                    preparatório antes da compra.
                  </p>
                  <Link href="/como-produzimos" className={styles.textLink}>
                    Como produzimos <ArrowRight size={13} aria-hidden="true" />
                  </Link>
                </article>
                <article className={styles.trustCard}>
                  <span className={styles.trustIcon} aria-hidden="true">
                    <ShieldCheck size={18} />
                  </span>
                  <h3>Compra segura</h3>
                  <p>
                    7 dias de garantia, acesso por 12 meses e pagamento transparente via Pix ou
                    cartão.
                  </p>
                  <Link href="#faq" className={styles.textLink}>
                    Ver dúvidas <ArrowRight size={13} aria-hidden="true" />
                  </Link>
                </article>
              </div>

              <div className={styles.founderNote}>
                <Image
                  src="/brand/eduardo-ribeiro.webp"
                  alt="Eduardo Ribeiro, fundador do Futuro Servidor"
                  width={160}
                  height={160}
                  className={styles.founderAvatar}
                />
                <div>
                  <span className={styles.kicker}>Quem está por trás</span>
                  <blockquote className={styles.founderQuote}>
                    “Criei o Futuro Servidor porque a preparação para concursos ainda é tratada
                    como um mercado de promessas. Quero um lugar em que o aluno saiba o que
                    estudar, por que estudar e como medir o próprio avanço.”
                  </blockquote>
                  <div className={styles.founderCite}>
                    <strong>Eduardo Ribeiro</strong>
                    <span>Fundador e desenvolvedor</span>
                  </div>
                  <div className={styles.founderLinks}>
                    <Link href="/sobre" className={styles.textLink}>
                      Conhecer o projeto <ArrowRight size={13} aria-hidden="true" />
                    </Link>
                    <Link href="/como-produzimos" className={styles.textLink}>
                      Como produzimos <ArrowRight size={13} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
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
