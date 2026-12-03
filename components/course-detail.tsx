import Link from 'next/link'
import Image from 'next/image'
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ExternalLink,
  FileText,
  ShieldCheck,
  Video,
} from 'lucide-react'
import { CourseCard } from '@/components/patterns/course-card'
import { CourseReviews } from '@/components/course-reviews'
import { PageHeader } from '@/components/patterns/page-header'
import { SectionHeader } from '@/components/patterns/section-header'
import { brand } from '@/lib/brand'
import { toCourseCardData } from '@/lib/catalog-card'
import { catalogStatusLabel, catalogStatusTone } from '@/lib/catalog-types'
import type { CatalogExam } from '@/lib/catalog-types'
import { getCourseFaq } from '@/lib/course-faq'
import type { ProductReview } from '@/lib/reviews'
import styles from './course-detail.module.css'

export function CourseDetail({
  exam,
  related = [],
  reviews = [],
}: {
  exam: CatalogExam
  related?: CatalogExam[]
  reviews?: ProductReview[]
}) {
  const discount =
    exam.compareAtCents > exam.priceCents
      ? Math.round((1 - exam.priceCents / exam.compareAtCents) * 100)
      : 0
  const accessMonths = Math.max(1, Math.round(exam.accessDays / 30))
  const faq = getCourseFaq(exam)

  return (
    <main className={styles.page}>
      <div className={styles.content}>
        <PageHeader
          breadcrumb={
            <nav aria-label="Breadcrumb">
              <Link href="/">Início</Link>{' '}
              <span aria-hidden="true">/</span>{' '}
              <Link href="/concursos">Concursos</Link>{' '}
              <span aria-hidden="true">/</span> <span>{exam.title}</span>
            </nav>
          }
          kicker={`Preparatório · ${exam.board}`}
          title={exam.title}
          description={`${exam.role}. Prepare-se do edital à posse com aulas em vídeo${
            exam.pdfs > 0 ? ' e PDFs' : ''
          }.`}
          meta={
            <>
              <span className={`ds-badge ds-badge--${catalogStatusTone[exam.status]}`}>
                {catalogStatusLabel(exam.status)}
              </span>
              <span>
                Remuneração de <strong>{exam.salary}</strong>
              </span>
            </>
          }
        />

        <div className={styles.metrics} aria-label="Resumo do preparatório">
          <span className={styles.metric}>
            <Video size={15} aria-hidden="true" />
            <span><b>{exam.hours}h</b> de vídeo</span>
          </span>
          {exam.pdfs > 0 ? (
            <span className={styles.metric}>
              <FileText size={15} aria-hidden="true" />
              <span><b>{exam.pdfs}</b> PDFs</span>
            </span>
          ) : null}
          <span className={styles.metric}>
            <ShieldCheck size={15} aria-hidden="true" />
            <span><b>{exam.board}</b> · banca</span>
          </span>
        </div>

        <div className={styles.grid}>
          <div className={styles.main}>
            <section>
              <SectionHeader
                kicker="Conteúdo programático"
                title="O que você vai estudar"
                description="As disciplinas que sustentam a prova, organizadas para você avançar sem perder o fio do edital."
                meta={<span>{exam.subjects.length} disciplinas</span>}
              />
              <ol className={styles.subjects}>
                {exam.subjects.map((subject, index) => (
                  <li key={subject} className={styles.subject}>
                    <span className={styles.subjectNumber} aria-hidden="true">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <div className={styles.subjectBody}>
                      <strong>{subject}</strong>
                      <span>Aulas em vídeo{exam.pdfs > 0 ? ' · PDF esquematizado' : ''}</span>
                    </div>
                    <BookOpen size={16} aria-hidden="true" />
                  </li>
                ))}
              </ol>
            </section>

            <section>
              <SectionHeader
                kicker="Incluído no pacote"
                title="Tudo o que vem com você"
                description="Material de estudo, atualizações e revisão para acompanhar o edital até a prova."
              />
              <ul className={styles.includes}>
                {exam.includes.map((item) => (
                  <li key={item} className={styles.include}>
                    <Check size={15} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <SectionHeader
                kicker="Como funciona"
                title="Do primeiro clique à posse"
                description="Um caminho simples, sem promessa vazia: escolha o pacote, estude com direção e acompanhe seu progresso."
              />
              <div className={styles.steps}>
                <div className={styles.step}>
                  <span>01</span>
                  <strong>Escolha o preparatório</strong>
                  <p>Você compra o pacote do concurso e libera o acesso na hora.</p>
                </div>
                <div className={styles.step}>
                  <span>02</span>
                  <strong>Estude com um plano</strong>
                  <p>
                    Aulas{exam.pdfs > 0 ? ' e PDFs' : ''} seguem a ordem do edital e da banca.
                  </p>
                </div>
                <div className={styles.step}>
                  <span>03</span>
                  <strong>Acompanhe a evolução</strong>
                  <p>O progresso mostra o que já foi batido e o que ainda falta.</p>
                </div>
              </div>
            </section>
          </div>

          <aside id="investimento" className={styles.checkout} aria-labelledby="investimento-title">
            <span className="ds-kicker">Investimento</span>
            <h2 id="investimento-title" className={styles.checkoutTitle}>
              Garanta seu acesso
            </h2>
            <p className={styles.checkoutDescription}>
              {exam.title} · {exam.role}
            </p>

            {discount > 0 ? (
              <div className={styles.oldPrice}>
                De <s>{exam.compareAt}</s>
              </div>
            ) : null}
            <div className={styles.price}>
              {exam.price}
              <span>no Pix</span>
            </div>
            {discount > 0 ? (
              <div className={styles.discount}>
                <Check size={13} aria-hidden="true" /> {discount}% de desconto no Pix
              </div>
            ) : null}
            <div className={styles.installments}>ou {exam.installment} no cartão</div>

            <div className={styles.divider} />

            <ul className={styles.benefits}>
              <li>
                <Check size={13} aria-hidden="true" /> {accessMonths} meses de acesso
              </li>
              <li>
                <Check size={13} aria-hidden="true" /> Atualizações do edital inclusas
              </li>
              <li>
                <Check size={13} aria-hidden="true" /> Garantia de 7 dias
              </li>
            </ul>

            <Link
              href={`/checkout/${exam.slug}`}
              className={`ds-button ds-button--primary ${styles.cta}`}
            >
              Garantir meu acesso <ArrowRight size={15} aria-hidden="true" />
            </Link>

            <span className={styles.secure}>
              <ShieldCheck size={13} aria-hidden="true" /> Pagamento seguro
            </span>
            <p className={styles.support}>
              Dúvidas? <a href={`mailto:${brand.supportEmail}`}>Fale com a gente</a>.
            </p>
          </aside>
        </div>

        <section className={styles.founder} aria-label="Nota do fundador">
          <Image
            src="/brand/eduardo-ribeiro.webp"
            alt="Eduardo Ribeiro, fundador do Futuro Servidor"
            width={160}
            height={160}
            className={styles.founderAvatar}
          />
          <div className={styles.founderBody}>
            <span className="ds-kicker">Nota do fundador</span>
            <blockquote className={styles.quote}>
              “Criei o Futuro Servidor porque a preparação para concursos ainda é tratada como um
              mercado de promessas. Quero um lugar em que o aluno saiba exatamente o que estudar,
              por que estudar e como medir o próprio avanço. A aprovação é o começo — e o nosso
              trabalho é encurtar o caminho até ela.”
            </blockquote>
            <footer className={styles.founderCite}>
              <strong>Eduardo Ribeiro</strong>
              <span>Fundador e desenvolvedor</span>
              <a
                href="https://github.com/ribeirojer"
                target="_blank"
                rel="noreferrer"
                className={styles.founderLink}
                aria-label="GitHub de Eduardo Ribeiro"
              >
                <ExternalLink size={13} aria-hidden="true" /> GitHub · ribeirojer
              </a>
            </footer>
          </div>
        </section>

        <section className={styles.faq} aria-label="Perguntas frequentes">
          <SectionHeader
            kicker="Dúvidas"
            title="Perguntas frequentes"
            description="O essencial antes de começar a estudar."
          />
          <div className={styles.faqList}>
            {faq.map((item) => (
              <details key={item.question} className={styles.faqItem}>
                <summary className={styles.faqQuestion}>
                  <span>{item.question}</span>
                  <ChevronDown size={16} aria-hidden="true" />
                </summary>
                <p className={styles.faqAnswer}>{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <CourseReviews reviews={reviews} />

        {related.length ? (
          <section className={styles.related} aria-label="Outros preparatórios">
            <SectionHeader
              kicker="Continue explorando"
              title="Outros preparatórios"
              description="Outros concursos que podem fazer sentido para o seu próximo passo."
              action={
                <Link href="/catalogo" className="ds-button ds-button--secondary ds-button--sm">
                  Ver catálogo <ArrowRight size={14} aria-hidden="true" />
                </Link>
              }
            />
            <div className={styles.relatedGrid}>
              {related.map((item) => (
                <CourseCard key={item.id} course={toCourseCardData(item)} variant="compact" />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </main>
  )
}
