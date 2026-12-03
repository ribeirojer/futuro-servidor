import type { Metadata } from 'next'
import Link from 'next/link'
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  Clock3,
  GraduationCap,
} from 'lucide-react'
import { EmptyState } from '@/components/patterns/state-panel'
import { SectionHeader } from '@/components/patterns/section-header'
import { StudentShell } from '@/components/student/student-shell'
import { requireUser } from '@/lib/auth/session'
import { formatCount, formatDate } from '@/lib/format'
import { isEntitlementActive } from '@/lib/payments/entitlement'
import { createClient } from '@/lib/supabase/server'
import styles from '@/components/student/dashboard.module.css'

export const metadata: Metadata = {
  title: 'Sala de estudos',
}

const TIME_ZONE = 'America/Sao_Paulo'

type ExamRow = {
  title: string
  board: string
  role_title: string
}

type CourseRow = {
  id: string
  title: string
  slug: string
  order_index: number
}

type ProductRow = {
  id: string
  title: string
  slug: string
  access_days: number | null
  exams: ExamRow | ExamRow[] | null
  courses: CourseRow[] | null
}

type EntitlementRow = {
  id: string
  granted_at: string
  expires_at: string | null
  revoked_at: string | null
  products: ProductRow | ProductRow[] | null
}

type LessonContentRow = {
  id: string
  title: string
  duration_seconds: number
  order_index: number
  published_at: string | null
}

type ModuleContentRow = {
  id: string
  title: string
  order_index: number
  lessons: LessonContentRow[] | null
}

type CourseContentRow = {
  id: string
  title: string
  product_id: string
  modules: ModuleContentRow[] | null
}

type ProgressRow = {
  lesson_id: string
  position_seconds: number
  completed_at: string | null
  updated_at: string
}

type LessonMeta = {
  lessonId: string
  lessonTitle: string
  courseId: string
  courseTitle: string
  productId: string
  productTitle: string
}

type CourseMeta = {
  id: string
  title: string
  lessons: LessonContentRow[]
}

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

function dayKey(value: Date | string) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(typeof value === 'string' ? new Date(value) : value)
}

function activityDay(value: string) {
  const date = new Date(value)
  const today = new Date()

  if (dayKey(date) === dayKey(today)) return 'Hoje'

  const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000)
  if (dayKey(date) === dayKey(yesterday)) return 'Ontem'

  return capitalize(
    new Intl.DateTimeFormat('pt-BR', {
      weekday: 'long',
      timeZone: TIME_ZONE,
    }).format(date)
  )
}

function accessMonth(value: string | null) {
  if (!value) return 'Acesso vitalício'

  return new Intl.DateTimeFormat('pt-BR', {
    month: 'long',
    year: 'numeric',
    timeZone: TIME_ZONE,
  }).format(new Date(value))
}

export default async function StudentHomePage() {
  const user = await requireUser('/app')
  const supabase = await createClient()

  const [{ data: profile }, { data: entitlements }] = await Promise.all([
    supabase.from('profiles').select('full_name, email').eq('id', user.id).maybeSingle(),
    supabase
      .from('entitlements')
      .select(
        `
          id,
          granted_at,
          expires_at,
          revoked_at,
          products!inner (
            id,
            title,
            slug,
            access_days,
            exams!inner ( title, board, role_title ),
            courses ( id, title, slug, order_index )
          )
        `
      )
      .eq('user_id', user.id)
      .order('granted_at', { ascending: false })
      .returns<EntitlementRow[]>(),
  ])

  const name = profile?.full_name?.trim() || user.email?.split('@')[0] || 'Aluno'
  const email = profile?.email || user.email || ''
  const firstName = name.split(/\s+/)[0] || 'Aluno'
  const active = (entitlements ?? []).filter((entitlement) =>
    isEntitlementActive({
      expires_at: entitlement.expires_at,
      revoked_at: entitlement.revoked_at,
    })
  )
  const activeProducts = [
    ...new Map(
      active
        .map((entitlement) =>
          Array.isArray(entitlement.products)
            ? entitlement.products[0]
            : entitlement.products
        )
        .filter((product): product is ProductRow => Boolean(product))
        .map((product) => [product.id, product] as const)
    ).values(),
  ]
  const productById = new Map(activeProducts.map((product) => [product.id, product]))
  const courseIds = [
    ...new Set(activeProducts.flatMap((product) => (product.courses ?? []).map((course) => course.id))),
  ]

  let content: CourseContentRow[] = []
  if (courseIds.length > 0) {
    const { data } = await supabase
      .from('courses')
      .select(
        `
          id,
          title,
          product_id,
          modules (
            id,
            title,
            order_index,
            lessons ( id, title, duration_seconds, order_index, published_at )
          )
        `
      )
      .in('id', courseIds)
      .returns<CourseContentRow[]>()
    content = data ?? []
  }

  const courseMeta = new Map<string, CourseMeta>()
  const lessonMeta = new Map<string, LessonMeta>()

  for (const row of content) {
    const product = productById.get(row.product_id)
    if (!product) continue

    const lessons = [...(row.modules ?? [])]
      .sort((a, b) => a.order_index - b.order_index)
      .flatMap((module) =>
        [...(module.lessons ?? [])]
          .filter((lesson) => lesson.published_at)
          .sort((a, b) => a.order_index - b.order_index)
      )

    courseMeta.set(row.id, {
      id: row.id,
      title: row.title,
      lessons,
    })

    for (const lesson of lessons) {
      lessonMeta.set(lesson.id, {
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        courseId: row.id,
        courseTitle: row.title,
        productId: product.id,
        productTitle: product.title,
      })
    }
  }

  let progressRows: ProgressRow[] = []
  if (lessonMeta.size > 0) {
    const { data } = await supabase
      .from('lesson_progress')
      .select('lesson_id, position_seconds, completed_at, updated_at')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false })
    progressRows = (data ?? []).filter((row) => lessonMeta.has(row.lesson_id))
  }

  const progressByLesson = new Map(progressRows.map((row) => [row.lesson_id, row]))
  const completedIds = new Set(
    progressRows.filter((row) => row.completed_at).map((row) => row.lesson_id)
  )

  function courseStats(courseId: string) {
    const meta = courseMeta.get(courseId)
    const lessons = meta?.lessons ?? []
    const rows = lessons
      .map((lesson) => progressByLesson.get(lesson.id))
      .filter((row): row is ProgressRow => Boolean(row))
    const completed = rows.filter((row) => row.completed_at).length
    const last = [...rows].sort((a, b) => b.updated_at.localeCompare(a.updated_at))[0]
    const next = lessons.find((lesson) => !completedIds.has(lesson.id)) ?? lessons[0]

    return {
      lessons,
      total: lessons.length,
      completed,
      started: rows.length > 0,
      last,
      next,
    }
  }

  function productProgress(product: ProductRow) {
    const courses = [...(product.courses ?? [])].sort(
      (a, b) => a.order_index - b.order_index
    )
    const rows = courses.flatMap((course) => {
      const meta = courseMeta.get(course.id)
      return (meta?.lessons ?? [])
        .map((lesson) => progressByLesson.get(lesson.id))
        .filter((row): row is ProgressRow => Boolean(row))
    })
    const recent = [...rows].sort((a, b) => b.updated_at.localeCompare(a.updated_at))[0]
    let target: { lesson: LessonContentRow; course: CourseMeta } | null = null

    if (recent) {
      const info = lessonMeta.get(recent.lesson_id)
      const course = info ? courseMeta.get(info.courseId) : null

      if (course) {
        const next = course.lessons.find((lesson) => !completedIds.has(lesson.id))
        const lesson = recent.completed_at
          ? next ?? course.lessons[0]
          : course.lessons.find((item) => item.id === recent.lesson_id) ?? course.lessons[0]

        if (lesson) target = { lesson, course }
      }
    }

    if (!target) {
      const firstCourse =
        courses.find((course) => (courseMeta.get(course.id)?.lessons.length ?? 0) > 0) ??
        courses[0]
      const meta = firstCourse ? courseMeta.get(firstCourse.id) : null
      const lesson = meta?.lessons[0]

      if (meta && lesson) target = { lesson, course: meta }
    }

    const completed = courses.reduce(
      (total, course) => total + courseStats(course.id).completed,
      0
    )
    const totalLessons = courses.reduce(
      (total, course) => total + (courseMeta.get(course.id)?.lessons.length ?? 0),
      0
    )

    return {
      courses,
      recent,
      target,
      started: rows.length > 0,
      completed,
      totalLessons,
    }
  }

  const globalRecent = progressRows.find((row) => lessonMeta.has(row.lesson_id))
  const globalRecentInfo = globalRecent ? lessonMeta.get(globalRecent.lesson_id) : null
  const focusProduct = globalRecentInfo
    ? productById.get(globalRecentInfo.productId) ?? activeProducts[0]
    : activeProducts[0]
  const focusEntitlement = focusProduct
    ? active.find((entitlement) => {
        const product = Array.isArray(entitlement.products)
          ? entitlement.products[0]
          : entitlement.products
        return product?.id === focusProduct.id
      }) ?? active[0]
    : active[0]
  const focusStats = focusProduct ? productProgress(focusProduct) : null
  const focusExam = focusProduct
    ? Array.isArray(focusProduct.exams)
      ? focusProduct.exams[0]
      : focusProduct.exams
    : null
  const focusTarget = focusStats?.target ?? null
  const hasContinueTarget = Boolean(focusTarget)
  const focusTargetIsRecent =
    Boolean(globalRecent) && focusTarget?.lesson.id === globalRecent?.lesson_id
  const focusAllCompleted = focusTarget
    ? focusTarget.course.lessons.length > 0 &&
      courseStats(focusTarget.course.id).completed === focusTarget.course.lessons.length
    : false
  const continueLabel = !hasContinueTarget
    ? 'Ver meus pacotes'
    : !focusStats?.started
      ? 'Começar a estudar'
      : focusAllCompleted
        ? 'Revisar curso'
        : focusTargetIsRecent
          ? 'Continuar estudando'
          : 'Continuar no próximo passo'
  const continueHref = focusTarget
    ? `/app/curso/${focusTarget.course.id}/aula/${focusTarget.lesson.id}`
    : '/app/meus-pacotes'
  const continueKicker = !hasContinueTarget
    ? 'Seu preparatório'
    : !focusStats?.started
      ? 'Comece por aqui'
      : focusAllCompleted
        ? 'Curso concluído'
        : 'Continue de onde parou'
  const focusRecentInfo = focusStats?.recent
    ? lessonMeta.get(focusStats.recent.lesson_id)
    : null
  const focusRecentDay =
    focusRecentInfo && focusStats?.recent
      ? activityDay(focusStats.recent.updated_at)
      : null

  const activeCourseCount = activeProducts.reduce(
    (total, product) => total + (product.courses?.length ?? 0),
    0
  )

  const recentActivity = progressRows
    .filter((row) => lessonMeta.has(row.lesson_id))
    .slice(0, 4)
    .map((row) => ({
      row,
      info: lessonMeta.get(row.lesson_id)!,
      day: activityDay(row.updated_at),
      status: row.completed_at
        ? 'Concluída'
        : row.position_seconds > 0
          ? 'Em andamento'
          : 'Aberta',
    }))

  const now = new Date()
  const hour = Number(
    new Intl.DateTimeFormat('pt-BR', {
      hour: '2-digit',
      hour12: false,
      timeZone: TIME_ZONE,
    }).format(now)
  )
  const greeting = hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite'
  const weekday = capitalize(
    new Intl.DateTimeFormat('pt-BR', {
      weekday: 'long',
      timeZone: TIME_ZONE,
    }).format(now)
  )

  return (
    <StudentShell user={{ name, email }} active="sala" section="Sala de estudos">
      <section className={styles.hero} aria-labelledby="sala-title">
        <div>
          <span className={styles.eyebrow}>
            {weekday} · Sua preparação
          </span>
          <h1 id="sala-title" className={styles.title}>
            {greeting}, {firstName}.
          </h1>
          <p className={styles.lead}>
            {focusProduct
              ? `Vamos avançar um pouco na sua preparação para ${focusProduct.title}.`
              : 'Seu próximo passo começa por um preparatório.'}
          </p>
        </div>

        {active.length > 0 ? (
          <div className={styles.heroStats}>
            <div className={styles.stat}>
              <strong>{activeCourseCount}</strong>
              <span>
                {activeCourseCount === 1 ? 'curso disponível' : 'cursos disponíveis'}
              </span>
            </div>
            <div className={styles.stat}>
              <strong>{accessMonth(focusEntitlement?.expires_at ?? null)}</strong>
              <span>acesso até</span>
            </div>
          </div>
        ) : null}
      </section>

      {active.length === 0 ? (
        <div className={styles.emptyBlock}>
          <EmptyState
            icon={<GraduationCap size={20} aria-hidden="true" />}
            title="Sua primeira cadeira começa aqui"
            description="Escolha o preparatório do concurso que vai mudar sua carreira. O acesso é liberado após a confirmação do pagamento."
            action={
              <Link href="/catalogo" className="ds-button ds-button--primary ds-button--sm">
                Ver preparatórios <ArrowRight size={14} aria-hidden="true" />
              </Link>
            }
          />
        </div>
      ) : (
        <>
          <section className={styles.continueCard} aria-labelledby="continue-title">
            <div className={styles.continueHead}>
              <span className="ds-badge ds-badge--success">Acesso ativo</span>
              <span>
                {focusExam?.board ?? 'Preparatório'} · {focusProduct?.title}
              </span>
            </div>

            <div className={styles.continueBody}>
              <div>
                <span className={styles.continueKicker}>{continueKicker}</span>
                <h2 id="continue-title">
                  {focusTarget?.lesson.title ?? focusProduct?.title ?? 'Seu preparatório'}
                </h2>
                <p>
                  {focusTarget
                    ? `${focusTarget.course.title} · ${focusProduct?.title}`
                    : 'Seu conteúdo aparecerá aqui quando estiver disponível.'}
                </p>
              </div>
              <Link
                href={continueHref}
                className={`ds-button ds-button--primary ${styles.continueCta}`}
              >
                {continueLabel} <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>

            <div className={styles.continueFoot}>
              <span>
                <Clock3 size={12} aria-hidden="true" />
                {focusRecentDay
                  ? `Última atividade: ${focusRecentDay.toLowerCase()}`
                  : hasContinueTarget
                    ? 'Nenhuma aula iniciada ainda'
                    : 'Conteúdo em preparação'}
              </span>
              {focusStats && focusStats.totalLessons > 0 ? (
                <span>
                  {focusStats.completed} de{' '}
                  {formatCount(focusStats.totalLessons, 'aula', 'aulas')}{' '}
                  {focusStats.totalLessons === 1 ? 'concluída' : 'concluídas'}
                </span>
              ) : null}
            </div>
          </section>

          <section className={styles.section} aria-labelledby="cursos-title">
            <SectionHeader
              kicker="Seus cursos"
              title="Seus preparatórios"
              description="Veja onde você parou em cada curso e retome pelo próximo passo."
              meta={<span>{formatCount(activeCourseCount, 'curso', 'cursos')}</span>}
              action={
                <Link href="/app/meus-pacotes" className="ds-button ds-button--ghost ds-button--sm">
                  Ver meus pacotes <ArrowRight size={14} aria-hidden="true" />
                </Link>
              }
            />

            <div className={styles.productList}>
              {activeProducts.map((product) => {
                const productData = productProgress(product)
                const entitlement = active.find((item) => {
                  const itemProduct = Array.isArray(item.products)
                    ? item.products[0]
                    : item.products
                  return itemProduct?.id === product.id
                })
                const exam = Array.isArray(product.exams)
                  ? product.exams[0]
                  : product.exams
                const productTarget = productData.target
                const productHref = productTarget
                  ? `/app/curso/${productTarget.course.id}/aula/${productTarget.lesson.id}`
                  : '/app/meus-pacotes'

                return (
                  <article key={product.id} className={styles.productCard}>
                    <div className={styles.productHead}>
                      <div>
                        <div className={styles.productBadges}>
                          <span className="ds-badge ds-badge--neutral">
                            {exam?.board ?? 'Preparatório'}
                          </span>
                          <span className="ds-badge ds-badge--success">Acesso ativo</span>
                        </div>
                        <h3>{product.title}</h3>
                        <p>{exam?.role_title ?? 'Preparatório completo'}</p>
                      </div>
                      <span className={styles.access}>
                        <CalendarCheck size={12} aria-hidden="true" /> Até{' '}
                        {formatDate(entitlement?.expires_at ?? null)}
                      </span>
                    </div>

                    <div className={styles.courseList}>
                      {productData.courses.map((course) => {
                        const stats = courseStats(course.id)
                        const lessonCount = formatCount(stats.total, 'aula', 'aulas')
                        const state =
                          stats.total === 0
                            ? 'empty'
                            : !stats.started
                              ? 'idle'
                              : stats.completed === stats.total
                                ? 'done'
                                : 'active'
                        const label =
                          state === 'empty'
                            ? 'Conteúdo em preparação'
                            : state === 'idle'
                              ? `Não iniciado · ${lessonCount}`
                              : state === 'done'
                                ? `Concluído · ${lessonCount}`
                                : stats.completed === 0
                                  ? `Em andamento · 0 de ${lessonCount}`
                                  : `${stats.completed} de ${lessonCount}`

                        return (
                          <Link
                            key={course.id}
                            href={`/app/curso/${course.id}`}
                            className={styles.courseRow}
                          >
                            <span className={styles.courseName}>
                              <BookOpen size={14} aria-hidden="true" />
                              <span>
                                <strong>{course.title}</strong>
                                {stats.last ? (
                                  <small>
                                    Última atividade: {activityDay(stats.last.updated_at).toLowerCase()}
                                  </small>
                                ) : (
                                  <small>Ainda não acessado</small>
                                )}
                              </span>
                            </span>
                            <span className={styles.courseStatus} data-state={state}>
                              {label}
                            </span>
                            <ArrowRight size={14} aria-hidden="true" />
                          </Link>
                        )
                      })}
                    </div>

                    <div className={styles.productActions}>
                      <Link href={productHref} className="ds-button ds-button--primary ds-button--sm">
                        {productData.started ? 'Continuar estudando' : 'Começar a estudar'}{' '}
                        <ArrowRight size={14} aria-hidden="true" />
                      </Link>
                      <Link
                        href={`/concursos/${product.slug}`}
                        className="ds-button ds-button--ghost ds-button--sm"
                      >
                        Ver preparatório
                      </Link>
                    </div>
                  </article>
                )
              })}
            </div>
          </section>

          <section className={styles.section} aria-labelledby="atividade-title">
            <SectionHeader
              kicker="Continue sua preparação"
              title="Atividade recente"
              description="As últimas aulas que você abriu, para retomar sem procurar."
            />

            {recentActivity.length > 0 ? (
              <ol className={styles.activityList}>
                {recentActivity.map(({ row, info, day, status }) => (
                  <li key={`${row.lesson_id}-${row.updated_at}`}>
                    <Link
                      href={`/app/curso/${info.courseId}/aula/${info.lessonId}`}
                      className={styles.activityItem}
                    >
                      <span className={styles.activityDay}>{day}</span>
                      <span className={styles.activityText}>
                        <strong>{info.lessonTitle}</strong>
                        <small>
                          {info.courseTitle} · {info.productTitle}
                        </small>
                      </span>
                      <span className={styles.activityStatus}>{status}</span>
                      <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ol>
            ) : (
              <p className={styles.emptyNote}>
                Quando você começar uma aula, seu histórico aparece aqui.
              </p>
            )}
          </section>
        </>
      )}
    </StudentShell>
  )
}
