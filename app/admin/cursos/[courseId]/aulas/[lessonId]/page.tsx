import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, Clock3, ExternalLink, Save, Trash2 } from 'lucide-react'
import { ConfirmButton } from '@/components/admin/confirm-button'
import { LessonAssets } from '@/components/admin/lesson-assets'
import {
  deleteLessonAction,
  updateLessonAction,
} from '@/lib/admin/actions'
import { requireAdmin } from '@/lib/auth/admin'
import { isStreamUploadConfigured } from '@/lib/cloudflare/stream'
import { formatDuration } from '@/lib/format'
import styles from '@/components/admin/admin.module.css'

export const metadata: Metadata = {
  title: 'Editar aula',
}

type ExamRow = { title: string; board: string }

type ProductRow = {
  title: string
  exams: ExamRow | ExamRow[] | null
}

type CourseRow = {
  id: string
  title: string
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
  slug: string
  description: string
  duration_seconds: number
  stream_uid: string | null
  thumbnail_url: string | null
  is_free: boolean
  order_index: number
  published_at: string | null
  modules: ModuleRow | ModuleRow[] | null
}

type MaterialRow = {
  id: string
  title: string
  kind: string
  size_bytes: number | null
}

function first<T>(value: T | T[] | null): T | null {
  if (!value) return null
  return Array.isArray(value) ? (value[0] ?? null) : value
}

export default async function AdminLessonPage({
  params,
  searchParams,
}: {
  params: Promise<{ courseId: string; lessonId: string }>
  searchParams: Promise<{ erro?: string; salvo?: string }>
}) {
  const { courseId, lessonId } = await params
  const { supabase } = await requireAdmin(
    `/admin/cursos/${courseId}/aulas/${lessonId}`
  )
  const messages = await searchParams

  const [{ data }, { data: materials }] = await Promise.all([
    supabase
      .from('lessons')
      .select(
        `
          id,
          title,
          slug,
          description,
          duration_seconds,
          stream_uid,
          thumbnail_url,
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
              products!inner ( title, exams ( title, board ) )
            )
          )
        `
      )
      .eq('id', lessonId)
      .maybeSingle(),
    supabase
      .from('lesson_materials')
      .select('id, title, kind, size_bytes')
      .eq('lesson_id', lessonId)
      .order('created_at'),
  ])

  if (!data) notFound()

  const lesson = data as LessonRow
  const moduleRow = first(lesson.modules)
  const course = moduleRow ? first(moduleRow.courses) : null
  const product = course ? first(course.products) : null
  const exam = product ? first(product.exams) : null

  if (!moduleRow || !course || course.id !== courseId) notFound()

  const materialList = (materials ?? []) as MaterialRow[]
  const durationMinutes = Math.round(lesson.duration_seconds / 60)

  return (
    <>
      <Link href={`/admin/cursos/${courseId}`} className={styles.linkMuted}>
        <ArrowLeft size={11} aria-hidden="true" /> Voltar para {course.title}
      </Link>

      <header className={`${styles.pageHead} ${styles.pageHeadSpaced}`}>
        <div>
          <span className={styles.eyebrow}>
            {exam?.board ? `${exam.board} · ` : ''}
            {product?.title ?? course.title} · {moduleRow.title}
          </span>
          <h1 className={styles.title}>{lesson.title}</h1>
          <p className={styles.description}>
            <Clock3 size={11} aria-hidden="true" />{' '}
            {formatDuration(lesson.duration_seconds)} ·{' '}
            {lesson.published_at ? 'publicada' : 'rascunho'} ·{' '}
            {lesson.is_free ? 'aula grátis' : 'acesso exclusivo'}
          </p>
        </div>
        <div className={styles.headActions}>
          {lesson.published_at && (
            <Link
              href={`/app/curso/${courseId}/aula/${lesson.id}`}
              className={styles.secondaryButton}
              target="_blank"
            >
              <ExternalLink size={13} aria-hidden="true" /> Ver como aluno
            </Link>
          )}
        </div>
      </header>

      {messages.erro && <p className={styles.errorBox}>{messages.erro}</p>}
      {messages.salvo && <p className={styles.successBox}>{messages.salvo}</p>}

      <div className={styles.editorGrid}>
        <div className={styles.editorMain}>
          <section className={styles.panel}>
            <header className={styles.panelHead}>
              <div>
                <h2 className={styles.panelTitle}>Dados da aula</h2>
                <p className={styles.panelText}>
                  O título, a duração e a ordem aparecem na área do aluno. O slug é
                  interno.
                </p>
              </div>
            </header>
            <div className={styles.panelBody}>
              <form action={updateLessonAction} className={styles.form}>
                <input type="hidden" name="course_id" value={courseId} />
                <input type="hidden" name="lesson_id" value={lesson.id} />
                <input
                  type="hidden"
                  name="published_at"
                  value={lesson.published_at ?? ''}
                />

                <div className={styles.formGrid}>
                  <label className={`${styles.field} ${styles.fieldWide}`}>
                    <span className={styles.label}>Título *</span>
                    <input
                      name="title"
                      className={styles.input}
                      defaultValue={lesson.title}
                      required
                      minLength={3}
                    />
                  </label>

                  <label className={styles.field}>
                    <span className={styles.label}>Slug *</span>
                    <input
                      name="slug"
                      className={styles.input}
                      defaultValue={lesson.slug}
                      required
                    />
                  </label>

                  <label className={styles.field}>
                    <span className={styles.label}>Duração (min)</span>
                    <input
                      name="duration_minutes"
                      type="number"
                      className={styles.input}
                      defaultValue={durationMinutes}
                      min={0}
                    />
                  </label>

                  <label className={styles.field}>
                    <span className={styles.label}>Ordem no módulo</span>
                    <input
                      name="order_index"
                      type="number"
                      className={styles.input}
                      defaultValue={lesson.order_index}
                      min={0}
                    />
                  </label>

                  <div className={styles.field}>
                    <span className={styles.label}>Publicação e acesso</span>
                    <label className={styles.checkboxRow}>
                      <input
                        type="checkbox"
                        name="published"
                        defaultChecked={Boolean(lesson.published_at)}
                      />{' '}
                      Publicada
                    </label>
                    <label className={styles.checkboxRow}>
                      <input
                        type="checkbox"
                        name="is_free"
                        defaultChecked={lesson.is_free}
                      />{' '}
                      Aula grátis
                    </label>
                  </div>

                  <label className={`${styles.field} ${styles.fieldWide}`}>
                    <span className={styles.label}>Descrição</span>
                    <textarea
                      name="description"
                      className={styles.textarea}
                      defaultValue={lesson.description}
                      placeholder="Resumo do conteúdo da aula"
                    />
                  </label>
                </div>

                <div className={styles.formActions}>
                  <button type="submit" className={styles.primaryButton}>
                    <Save size={13} aria-hidden="true" /> Salvar aula
                  </button>
                </div>
              </form>
            </div>
          </section>

          <section className={styles.dangerZone}>
            <h2 className={styles.dangerTitle}>Excluir aula</h2>
            <p className={styles.dangerText}>
              A aula, os materiais e o progresso dos alunos serão removidos. O vídeo
              permanece no Cloudflare Stream. Não há como desfazer.
            </p>
            <form action={deleteLessonAction}>
              <input type="hidden" name="course_id" value={courseId} />
              <input type="hidden" name="lesson_id" value={lesson.id} />
              <ConfirmButton
                type="submit"
                className={styles.dangerButton}
                title="Excluir esta aula?"
                message={`Excluir a aula "${lesson.title}"?`}
              >
                <Trash2 size={13} aria-hidden="true" /> Excluir aula
              </ConfirmButton>
            </form>
          </section>
        </div>

        <aside className={styles.editorSide}>
          <LessonAssets
            lessonId={lesson.id}
            courseId={courseId}
            streamUid={lesson.stream_uid}
            thumbnailUrl={lesson.thumbnail_url}
            materials={materialList}
            streamUploadConfigured={isStreamUploadConfigured()}
          />
        </aside>
      </div>
    </>
  )
}
