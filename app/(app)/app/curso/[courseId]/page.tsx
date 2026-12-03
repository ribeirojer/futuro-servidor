import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  ArrowRight,
  BookOpen,
  Check,
  Clock3,
  LockKeyhole,
  PlayCircle,
} from 'lucide-react'
import { StudentShell } from '@/components/student/student-shell'
import { CourseReviewForm } from '@/components/student/course-review-form'
import type { ExistingProductReview } from '@/components/student/course-review-form'
import { requireUser } from '@/lib/auth/session'
import { formatCount, formatDuration } from '@/lib/format'
import { isEntitlementActive } from '@/lib/payments/entitlement'
import { createClient } from '@/lib/supabase/server'
import styles from '@/components/student/course.module.css'

export const metadata: Metadata = {
  title: 'Curso',
}

type ExamRow = {
  title: string
  board: string
  role_title: string
}

type ProductRow = {
  id: string
  title: string
  slug: string
  access_days: number | null
  exams: ExamRow | ExamRow[] | null
}

type LessonRow = {
  id: string
  title: string
  duration_seconds: number
  is_free: boolean
  order_index: number
  published_at: string | null
}

type ModuleRow = {
  id: string
  title: string
  order_index: number
  lessons: LessonRow[] | null
}

type CourseRow = {
  id: string
  title: string
  slug: string
  description: string | null
  product_id: string
  products: ProductRow | ProductRow[] | null
  modules: ModuleRow[] | null
}

type ProgressRow = {
  lesson_id: string
  position_seconds: number
  completed_at: string | null
}

export default async function CoursePage({
  params,
}: {
  params: Promise<{ courseId: string }>
}) {
  const { courseId } = await params
  const user = await requireUser(`/app/curso/${courseId}`)
  const supabase = await createClient()

  const [{ data: profile }, { data: course }] = await Promise.all([
    supabase.from('profiles').select('full_name, email').eq('id', user.id).maybeSingle(),
    supabase
      .from('courses')
      .select(
        `
          id,
          title,
          slug,
          description,
          product_id,
          products!inner (
            id,
            title,
            slug,
            access_days,
            exams!inner ( title, board, role_title )
          ),
          modules (
            id,
            title,
            order_index,
            lessons ( id, title, duration_seconds, is_free, order_index, published_at )
          )
        `
      )
      .eq('id', courseId)
      .maybeSingle<CourseRow>(),
  ])

  if (!course) {
    notFound()
  }

  const product = Array.isArray(course.products) ? course.products[0] : course.products
  if (!product) notFound()

  const exam = Array.isArray(product.exams) ? product.exams[0] : product.exams
  const name = profile?.full_name?.trim() || user.email?.split('@')[0] || 'Aluno'
  const email = profile?.email || user.email || ''

  const { data: entitlement } = await supabase
    .from('entitlements')
    .select('expires_at, revoked_at')
    .eq('user_id', user.id)
    .eq('product_id', product.id)
    .maybeSingle()

  const hasAccess = isEntitlementActive(entitlement)

  if (!hasAccess) {
    return (
      <StudentShell
        user={{ name, email }}
        active="pacotes"
        section="Curso"
        backHref="/app/meus-pacotes"
        backLabel="Meus pacotes"
      >
        <div className={styles.locked}>
          <div className={styles.lockedIcon}>
            <LockKeyhole size={24} />
          </div>
          <span className={styles.eyebrow}>CONTEÚDO EXCLUSIVO</span>
          <h1 className={styles.lockedTitle}>Este curso ainda não está liberado.</h1>
          <p className={styles.lockedText}>
            Garanta o preparatório <strong>{product.title}</strong> para acessar todas as
            aulas, materiais e atualizações.
          </p>
          <Link href={`/checkout/${product.slug}`} className={styles.primary}>
            Garantir meu acesso <ArrowRight size={14} aria-hidden="true" />
          </Link>
          <Link href="/catalogo" className={styles.secondary}>
            Ver outros preparatórios
          </Link>
        </div>
      </StudentShell>
    )
  }

  const { data: review } = await supabase
    .from('product_reviews')
    .select('rating, title, body, status')
    .eq('user_id', user.id)
    .eq('product_id', product.id)
    .maybeSingle()

  const initialReview: ExistingProductReview | null = review
    ? {
        rating: review.rating,
        title: review.title,
        body: review.body,
        status: review.status as ExistingProductReview['status'],
      }
    : null

  const modules = [...(course.modules ?? [])]
    .sort((a, b) => a.order_index - b.order_index)
    .map(module => ({
      ...module,
      lessons: [...(module.lessons ?? [])]
        .filter(lesson => lesson.published_at)
        .sort((a, b) => a.order_index - b.order_index),
    }))
    .filter(module => module.lessons.length > 0)

  const lessons = modules.flatMap(module => module.lessons)
  const lessonIds = lessons.map(lesson => lesson.id)

  let progressRows: ProgressRow[] = []

  if (lessonIds.length > 0) {
    const { data } = await supabase
      .from('lesson_progress')
      .select('lesson_id, position_seconds, completed_at')
      .eq('user_id', user.id)
      .in('lesson_id', lessonIds)

    progressRows = data ?? []
  }

  const completedIds = new Set(
    progressRows.filter(row => row.completed_at).map(row => row.lesson_id)
  )
  const completedCount = lessons.filter(lesson => completedIds.has(lesson.id)).length
  const continueLesson =
    lessons.find(lesson => !completedIds.has(lesson.id)) ?? lessons[0] ?? null

  return (
    <StudentShell
      user={{ name, email }}
      active="pacotes"
      section={product.title}
      backHref="/app/meus-pacotes"
      backLabel="Meus pacotes"
    >
      <section className={styles.hero}>
        <div>
          <span className={styles.eyebrow}>
            {exam?.board ?? 'PREPARATÓRIO'} · {product.title}
          </span>
          <h1 className={styles.title}>{course.title}</h1>
          <div className={styles.meta}>
            <span>
              <BookOpen size={13} aria-hidden="true" />{' '}
              {formatCount(modules.length, 'módulo', 'módulos')} ·{' '}
              {formatCount(lessons.length, 'aula', 'aulas')}
            </span>
            <span>
              <Clock3 size={13} aria-hidden="true" />{' '}
              {formatDuration(lessons.reduce((total, lesson) => total + lesson.duration_seconds, 0))}{' '}
              de conteúdo
            </span>
          </div>
        </div>

        <div className={styles.progressBox}>
          <div className={styles.progressTop}>
            <strong>
              {completedCount}/{lessons.length}
            </strong>
            <span>
              {lessons.length === 1 ? 'aula concluída' : 'aulas concluídas'}
            </span>
          </div>
          <p className={styles.progressCaption}>
            {lessons.length === 0
              ? 'Conteúdo em preparação.'
              : completedCount === lessons.length
                ? 'Curso concluído. Hora de revisar.'
                : 'Seu progresso fica salvo automaticamente.'}
          </p>
          {continueLesson && (
            <Link
              href={`/app/curso/${course.id}/aula/${continueLesson.id}`}
              className={styles.continue}
            >
              <PlayCircle size={14} aria-hidden="true" />{' '}
              {completedCount === lessons.length && lessons.length > 0
                ? 'Revisar curso'
                : completedCount > 0
                  ? 'Continuar de onde parei'
                  : 'Começar o curso'}
            </Link>
          )}
        </div>
      </section>

      <div className={styles.modules}>
        {modules.map((module, moduleIndex) => (
          <section key={module.id} className={styles.module}>
            <header className={styles.moduleHead}>
              <strong>
                {String(moduleIndex + 1).padStart(2, '0')} · {module.title}
              </strong>
              <span>{formatCount(module.lessons.length, 'aula', 'aulas')}</span>
            </header>
            <div className={styles.lessonList}>
              {module.lessons.map(lesson => {
                const done = completedIds.has(lesson.id)
                return (
                  <Link
                    key={lesson.id}
                    href={`/app/curso/${course.id}/aula/${lesson.id}`}
                    className={styles.lessonRow}
                  >
                    <span className={`${styles.lessonCheck} ${done ? styles.lessonDone : ''}`}>
                      {done ? <Check size={11} /> : <PlayCircle size={11} />}
                    </span>
                    <span className={styles.lessonText}>
                      <strong>{lesson.title}</strong>
                      <small>
                        <Clock3 size={10} aria-hidden="true" />{' '}
                        {formatDuration(lesson.duration_seconds)}
                        {lesson.is_free && <span className={styles.freeBadge}>GRÁTIS</span>}
                      </small>
                    </span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                )
              })}
            </div>
          </section>
        ))}
      </div>

      <CourseReviewForm
        productId={product.id}
        productSlug={product.slug}
        productTitle={product.title}
        courseId={course.id}
        initialReview={initialReview}
      />
    </StudentShell>
  )
}
