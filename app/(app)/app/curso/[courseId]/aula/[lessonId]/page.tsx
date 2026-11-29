import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight, Clock3, Download, FileText, LockKeyhole } from 'lucide-react'
import { LessonPlayer } from '@/components/student/lesson-player'
import { StudentShell } from '@/components/student/student-shell'
import courseStyles from '@/components/student/course.module.css'
import styles from '@/components/student/lesson.module.css'
import { requireUser } from '@/lib/auth/session'
import { isStreamConfigured } from '@/lib/cloudflare/stream'
import { formatDuration } from '@/lib/format'
import { isEntitlementActive } from '@/lib/payments/entitlement'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'Aula',
}

type ExamRow = {
  title: string
}

type ProductRow = {
  id: string
  title: string
  slug: string
  access_days: number | null
  exams: ExamRow | ExamRow[] | null
}

type CourseRow = {
  id: string
  title: string
  slug: string
  product_id: string
  products: ProductRow | ProductRow[] | null
}

type ModuleRow = {
  id: string
  title: string
  course_id: string
  courses: CourseRow | CourseRow[] | null
}

type LessonRow = {
  id: string
  title: string
  description: string | null
  duration_seconds: number
  stream_uid: string | null
  is_free: boolean
  order_index: number
  published_at: string | null
  modules: ModuleRow | ModuleRow[] | null
}

type NavLesson = {
  id: string
  title: string
  order_index: number
  published_at: string | null
}

type NavModule = {
  id: string
  title: string
  order_index: number
  lessons: NavLesson[] | null
}

type MaterialRow = {
  id: string
  title: string
  storage_path: string
  kind: string
  size_bytes: number | null
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ courseId: string; lessonId: string }>
}) {
  const { courseId, lessonId } = await params
  const user = await requireUser(`/app/curso/${courseId}/aula/${lessonId}`)
  const supabase = await createClient()

  const [{ data: profile }, { data: lesson }] = await Promise.all([
    supabase.from('profiles').select('full_name, email').eq('id', user.id).maybeSingle(),
    supabase
      .from('lessons')
      .select(
        `
          id,
          title,
          description,
          duration_seconds,
          stream_uid,
          is_free,
          order_index,
          published_at,
          modules!inner (
            id,
            title,
            course_id,
            courses!inner (
              id,
              title,
              slug,
              product_id,
              products!inner ( id, title, slug, access_days, exams!inner ( title ) )
            )
          )
        `
      )
      .eq('id', lessonId)
      .maybeSingle<LessonRow>(),
  ])

  if (!lesson) {
    notFound()
  }

  const moduleRow = Array.isArray(lesson.modules) ? lesson.modules[0] : lesson.modules
  const course = moduleRow?.courses
    ? Array.isArray(moduleRow.courses)
      ? moduleRow.courses[0]
      : moduleRow.courses
    : null
  const product = course?.products
    ? Array.isArray(course.products)
      ? course.products[0]
      : course.products
    : null

  if (!moduleRow || !course || !product || course.id !== courseId) {
    notFound()
  }

  if (!lesson.published_at) {
    notFound()
  }

  const name = profile?.full_name?.trim() || user.email?.split('@')[0] || 'Aluno'
  const email = profile?.email || user.email || ''

  const { data: entitlement } = await supabase
    .from('entitlements')
    .select('expires_at, revoked_at')
    .eq('user_id', user.id)
    .eq('product_id', product.id)
    .maybeSingle()

  const hasAccess = lesson.is_free || isEntitlementActive(entitlement)

  if (!hasAccess) {
    return (
      <StudentShell
        user={{ name, email }}
        active="pacotes"
        section={course.title}
        backHref={`/app/curso/${course.id}`}
        backLabel="Voltar ao curso"
      >
        <div className={courseStyles.locked}>
          <div className={courseStyles.lockedIcon}>
            <LockKeyhole size={24} />
          </div>
          <span className={courseStyles.eyebrow}>AULA EXCLUSIVA</span>
          <h1 className={courseStyles.lockedTitle}>Esta aula ainda não está liberada.</h1>
          <p className={courseStyles.lockedText}>
            Garanta o preparatório <strong>{product.title}</strong> para assistir a todas as
            aulas e baixar os materiais.
          </p>
          <Link href={`/checkout/${product.slug}`} className={courseStyles.primary}>
            Garantir meu acesso <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </StudentShell>
    )
  }

  const [{ data: progress }, { data: materials }, { data: navModules }] = await Promise.all([
    supabase
      .from('lesson_progress')
      .select('position_seconds, completed_at')
      .eq('user_id', user.id)
      .eq('lesson_id', lesson.id)
      .maybeSingle(),
    supabase.from('lesson_materials').select('*').eq('lesson_id', lesson.id),
    supabase
      .from('modules')
      .select('id, title, order_index, lessons ( id, title, order_index, published_at )')
      .eq('course_id', course.id)
      .order('order_index'),
  ])

  const materialLinks = await Promise.all(
    ((materials ?? []) as MaterialRow[]).map(async material => {
      const admin = createAdminClient()
      const { data } = await admin.storage
        .from('materials')
        .createSignedUrl(material.storage_path, 60 * 60)
      return { ...material, url: data?.signedUrl ?? null }
    })
  )

  const flatLessons = ((navModules ?? []) as NavModule[])
    .sort((a, b) => a.order_index - b.order_index)
    .flatMap(module =>
      (module.lessons ?? [])
        .filter(navLesson => navLesson.published_at)
        .sort((a, b) => a.order_index - b.order_index)
    )

  const currentIndex = flatLessons.findIndex(item => item.id === lesson.id)
  const previousLesson = currentIndex > 0 ? flatLessons[currentIndex - 1] : null
  const nextLesson =
    currentIndex >= 0 && currentIndex < flatLessons.length - 1
      ? flatLessons[currentIndex + 1]
      : null

  return (
    <StudentShell
      user={{ name, email }}
      active="pacotes"
      section={course.title}
      backHref={`/app/curso/${course.id}`}
      backLabel="Voltar ao curso"
    >
      <header className={styles.header}>
        <span className={styles.eyebrow}>
          {moduleRow.title} · AULA {String(lesson.order_index).padStart(2, '0')}
        </span>
        <h1 className={styles.title}>{lesson.title}</h1>
        <div className={styles.meta}>
          <span>
            <Clock3 size={13} aria-hidden="true" />{' '}
            {formatDuration(lesson.duration_seconds)}
          </span>
          <span>{course.title}</span>
          {lesson.is_free && <span className={styles.freeBadge}>AULA GRÁTIS</span>}
        </div>
      </header>

      <LessonPlayer
        lessonId={lesson.id}
        title={lesson.title}
        durationSeconds={lesson.duration_seconds}
        initialPosition={progress?.position_seconds ?? 0}
        initialCompleted={Boolean(progress?.completed_at)}
        streamUid={lesson.stream_uid}
        hasAccess={hasAccess}
        streamConfigured={isStreamConfigured()}
      />

      {lesson.description && <p className={styles.description}>{lesson.description}</p>}

      {materialLinks.length > 0 && (
        <section className={styles.materials}>
          <h2 className={styles.materialsTitle}>
            <FileText size={14} aria-hidden="true" /> Materiais da aula
          </h2>
          <div className={styles.materialList}>
            {materialLinks.map(material =>
              material.url ? (
                <a
                  key={material.id}
                  href={material.url}
                  target="_blank"
                  rel="noreferrer"
                  className={styles.materialLink}
                >
                  <Download size={13} aria-hidden="true" /> {material.title}
                </a>
              ) : null
            )}
          </div>
        </section>
      )}

      <nav className={styles.navigation} aria-label="Navegação entre aulas">
        {previousLesson ? (
          <Link
            href={`/app/curso/${course.id}/aula/${previousLesson.id}`}
            className={styles.navLink}
          >
            <span className={styles.navLabel}>
              <ArrowLeft size={11} aria-hidden="true" /> Aula anterior
            </span>
            <span className={styles.navTitle}>{previousLesson.title}</span>
          </Link>
        ) : (
          <span className={styles.navEmpty} />
        )}

        {nextLesson ? (
          <Link
            href={`/app/curso/${course.id}/aula/${nextLesson.id}`}
            className={`${styles.navLink} ${styles.navNext}`}
          >
            <span className={styles.navLabel}>
              Próxima aula <ArrowRight size={11} aria-hidden="true" />
            </span>
            <span className={styles.navTitle}>{nextLesson.title}</span>
          </Link>
        ) : (
          <span className={styles.navEmpty} />
        )}
      </nav>
    </StudentShell>
  )
}
