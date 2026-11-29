import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  ArrowLeft,
  Clock3,
  ExternalLink,
  FileText,
  Layers3,
  Plus,
  Save,
  Trash2,
} from 'lucide-react'
import { ConfirmButton } from '@/components/admin/confirm-button'
import {
  createLessonAction,
  createModuleAction,
  deleteCourseAction,
  deleteModuleAction,
  toggleLessonPublishedAction,
  updateCourseAction,
  updateModuleAction,
} from '@/lib/admin/actions'
import { requireAdmin } from '@/lib/auth/admin'
import { formatDuration } from '@/lib/format'
import styles from '@/components/admin/admin.module.css'

export const metadata: Metadata = {
  title: 'Editar curso',
}

type ProductRow = {
  id: string
  title: string
  slug: string
  exams: { title: string; board: string } | { title: string; board: string }[] | null
}

type LessonRow = {
  id: string
  title: string
  slug: string
  duration_seconds: number
  is_free: boolean
  order_index: number
  published_at: string | null
  stream_uid: string | null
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
  description: string
  product_id: string
  order_index: number
  products: ProductRow | ProductRow[] | null
  modules: ModuleRow[] | null
}

function first<T>(value: T | T[] | null): T | null {
  if (!value) return null
  return Array.isArray(value) ? (value[0] ?? null) : value
}

export default async function AdminCoursePage({
  params,
  searchParams,
}: {
  params: Promise<{ courseId: string }>
  searchParams: Promise<{ erro?: string; salvo?: string }>
}) {
  const { courseId } = await params
  const { supabase } = await requireAdmin(`/admin/cursos/${courseId}`)
  const messages = await searchParams

  const { data } = await supabase
    .from('courses')
    .select(
      `
        id,
        title,
        slug,
        description,
        product_id,
        order_index,
        products ( id, title, slug, exams ( title, board ) ),
        modules ( id, title, order_index, lessons ( id, title, slug, duration_seconds, is_free, order_index, published_at, stream_uid ) )
      `
    )
    .eq('id', courseId)
    .maybeSingle()

  if (!data) notFound()

  const course = data as CourseRow
  const product = first(course.products)
  const exam = product ? first(product.exams) : null
  const modules = [...(course.modules ?? [])].sort(
    (a, b) => a.order_index - b.order_index
  )
  const totalLessons = modules.reduce((total, module) => total + (module.lessons?.length ?? 0), 0)
  const publishedLessons = modules.reduce(
    (total, module) =>
      total + (module.lessons ?? []).filter(lesson => lesson.published_at).length,
    0
  )

  return (
    <>
      <Link href="/admin/cursos" className={styles.linkMuted}>
        <ArrowLeft size={11} aria-hidden="true" /> Voltar para cursos
      </Link>

      <header className={`${styles.pageHead} ${styles.pageHeadSpaced}`}>
        <div>
          <span className={styles.eyebrow}>
            {exam?.board ? `${exam.board} · ` : ''}
            {product?.title ?? 'CURSO'}
          </span>
          <h1 className={styles.title}>{course.title}</h1>
          <p className={styles.description}>
            {modules.length} módulo(s) · {totalLessons} aula(s) · {publishedLessons}{' '}
            publicada(s)
          </p>
        </div>
        <div className={styles.headActions}>
          <Link
            href={`/app/curso/${course.id}`}
            className={styles.secondaryButton}
            target="_blank"
          >
            <ExternalLink size={13} aria-hidden="true" /> Ver como aluno
          </Link>
        </div>
      </header>

      {messages.erro && <p className={styles.errorBox}>{messages.erro}</p>}
      {messages.salvo && <p className={styles.successBox}>{messages.salvo}</p>}

      <details className={`${styles.disclosure} ${styles.disclosureCard}`}>
        <summary>
          <Save size={12} aria-hidden="true" /> Editar dados do curso
        </summary>
        <div className={styles.panelBody}>
          <form action={updateCourseAction} className={styles.form}>
            <input type="hidden" name="course_id" value={course.id} />
            <div className={styles.formGrid}>
              <label className={styles.field}>
                <span className={styles.label}>Título *</span>
                <input
                  name="title"
                  className={styles.input}
                  defaultValue={course.title}
                  required
                  minLength={3}
                />
              </label>
              <label className={styles.field}>
                <span className={styles.label}>Slug *</span>
                <input
                  name="slug"
                  className={styles.input}
                  defaultValue={course.slug}
                  required
                />
              </label>
              <label className={`${styles.field} ${styles.fieldWide}`}>
                <span className={styles.label}>Descrição</span>
                <textarea
                  name="description"
                  className={styles.textarea}
                  defaultValue={course.description}
                />
              </label>
              <label className={styles.field}>
                <span className={styles.label}>Ordem no produto</span>
                <input
                  name="order_index"
                  type="number"
                  className={styles.input}
                  defaultValue={course.order_index}
                  min={0}
                />
              </label>
            </div>
            <div className={styles.formActions}>
              <button type="submit" className={styles.primaryButton}>
                <Save size={13} aria-hidden="true" /> Salvar curso
              </button>
            </div>
          </form>
        </div>
      </details>

      <section className={`${styles.panel} ${styles.panelSpaced}`}>
        <header className={styles.panelHead}>
          <div>
            <h2 className={styles.panelTitle}>
              <Layers3 size={13} aria-hidden="true" /> Módulos e aulas
            </h2>
            <p className={styles.panelText}>
              Ordene os módulos e aulas na sequência em que o aluno deve estudar. Aulas
              em rascunho não aparecem na área do aluno.
            </p>
          </div>
        </header>

        <div className={styles.panelBody}>
          {modules.length === 0 ? (
            <div className={styles.emptyState}>
              <h3 className={styles.emptyTitle}>Nenhum módulo ainda.</h3>
              <p className={styles.emptyText}>
                Crie o primeiro módulo abaixo e depois adicione as aulas.
              </p>
            </div>
          ) : (
            <div className={styles.moduleList}>
              {modules.map((module, moduleIndex) => {
                const lessons = [...(module.lessons ?? [])].sort(
                  (a, b) => a.order_index - b.order_index
                )

                return (
                  <article key={module.id} className={styles.moduleCard}>
                    <header className={styles.moduleHead}>
                      <div className={styles.moduleTitleWrap}>
                        <span className={styles.moduleMeta}>
                          MÓDULO {String(moduleIndex + 1).padStart(2, '0')}
                        </span>
                        <h3 className={styles.moduleTitle}>{module.title}</h3>
                      </div>
                      <div className={styles.moduleActions}>
                        <span className={styles.pill}>{lessons.length} aulas</span>
                        <form action={deleteModuleAction}>
                          <input type="hidden" name="course_id" value={course.id} />
                          <input type="hidden" name="module_id" value={module.id} />
                          <ConfirmButton
                            type="submit"
                            className={styles.dangerButton}
                            title="Excluir este módulo?"
                            message={`Excluir o módulo "${module.title}" e todas as aulas dele?`}
                          >
                            <Trash2 size={12} aria-hidden="true" /> Excluir
                          </ConfirmButton>
                        </form>
                      </div>
                    </header>

                    <div className={styles.lessonList}>
                      {lessons.length === 0 ? (
                        <p className={`${styles.emptyText} ${styles.emptyInset}`}>
                          Nenhuma aula neste módulo ainda.
                        </p>
                      ) : (
                        lessons.map(lesson => (
                          <div key={lesson.id} className={styles.lessonRow}>
                            <div>
                              <Link
                                href={`/admin/cursos/${course.id}/aulas/${lesson.id}`}
                                className={styles.lessonTitle}
                              >
                                {String(lesson.order_index).padStart(2, '0')}. {lesson.title}
                              </Link>
                              <div className={styles.lessonMeta}>
                                <span>
                                  <Clock3 size={10} aria-hidden="true" />{' '}
                                  {formatDuration(lesson.duration_seconds)}
                                </span>
                                {lesson.stream_uid ? (
                                  <span>vídeo enviado</span>
                                ) : (
                                  <span>sem vídeo</span>
                                )}
                                {lesson.is_free && (
                                  <span className={styles.badgeFree}>GRÁTIS</span>
                                )}
                                <span
                                  className={`${styles.lessonStatus} ${
                                    lesson.published_at
                                      ? styles.badgePublished
                                      : styles.badgeDraft
                                  }`}
                                >
                                  {lesson.published_at ? 'Publicada' : 'Rascunho'}
                                </span>
                              </div>
                            </div>
                            <div className={styles.lessonActions}>
                              <form action={toggleLessonPublishedAction}>
                                <input type="hidden" name="course_id" value={course.id} />
                                <input type="hidden" name="lesson_id" value={lesson.id} />
                                <input
                                  type="hidden"
                                  name="publish"
                                  value={lesson.published_at ? 'false' : 'true'}
                                />
                                <button type="submit" className={styles.smallButton}>
                                  {lesson.published_at ? 'Despublicar' : 'Publicar'}
                                </button>
                              </form>
                              <Link
                                href={`/admin/cursos/${course.id}/aulas/${lesson.id}`}
                                className={styles.smallButton}
                              >
                                Editar aula
                              </Link>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    <details className={styles.disclosure}>
                      <summary>
                        <Plus size={12} aria-hidden="true" /> Adicionar aula
                      </summary>
                      <form action={createLessonAction} className={styles.inlineForm}>
                        <input type="hidden" name="course_id" value={course.id} />
                        <input type="hidden" name="module_id" value={module.id} />
                        <div className={styles.formGrid}>
                          <label className={styles.field}>
                            <span className={styles.label}>Título da aula *</span>
                            <input
                              name="title"
                              className={styles.input}
                              placeholder="Ex.: Concordância verbal"
                              required
                              minLength={3}
                            />
                          </label>
                          <label className={styles.field}>
                            <span className={styles.label}>Slug</span>
                            <input
                              name="slug"
                              className={styles.input}
                              placeholder="concordancia-verbal"
                            />
                          </label>
                          <label className={styles.field}>
                            <span className={styles.label}>Duração (min)</span>
                            <input
                              name="duration_minutes"
                              type="number"
                              className={styles.input}
                              min={0}
                              defaultValue={0}
                            />
                          </label>
                          <div className={styles.field}>
                            <span className={styles.label}>Publicação</span>
                            <label className={styles.checkboxRow}>
                              <input type="checkbox" name="published" /> Publicar agora
                            </label>
                          </div>
                          <div className={styles.field}>
                            <span className={styles.label}>Acesso</span>
                            <label className={styles.checkboxRow}>
                              <input type="checkbox" name="is_free" /> Aula grátis
                            </label>
                          </div>
                          <label className={`${styles.field} ${styles.fieldWide}`}>
                            <span className={styles.label}>Descrição</span>
                            <textarea
                              name="description"
                              className={styles.textarea}
                              placeholder="Resumo do que a aula cobre"
                            />
                          </label>
                        </div>
                        <div className={styles.formActions}>
                          <button type="submit" className={styles.primaryButton}>
                            <Plus size={13} aria-hidden="true" /> Criar aula
                          </button>
                        </div>
                      </form>
                    </details>

                    <details className={styles.disclosure}>
                      <summary>
                        <FileText size={12} aria-hidden="true" /> Editar módulo
                      </summary>
                      <form action={updateModuleAction} className={styles.inlineForm}>
                        <input type="hidden" name="course_id" value={course.id} />
                        <input type="hidden" name="module_id" value={module.id} />
                        <div className={styles.inlineFields}>
                          <label className={styles.field}>
                            <span className={styles.label}>Título *</span>
                            <input
                              name="title"
                              className={styles.input}
                              defaultValue={module.title}
                              required
                              minLength={3}
                            />
                          </label>
                          <label className={`${styles.field} ${styles.fieldNarrow}`}>
                            <span className={styles.label}>Ordem</span>
                            <input
                              name="order_index"
                              type="number"
                              className={styles.input}
                              defaultValue={module.order_index}
                              min={0}
                            />
                          </label>
                          <button type="submit" className={styles.secondaryButton}>
                            <Save size={12} aria-hidden="true" /> Salvar
                          </button>
                        </div>
                      </form>
                    </details>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </section>

      <section className={`${styles.panel} ${styles.panelSpaced}`}>
        <header className={styles.panelHead}>
          <div>
            <h2 className={styles.panelTitle}>Novo módulo</h2>
            <p className={styles.panelText}>
              Módulos agrupam aulas por tema. A ordem é definida automaticamente.
            </p>
          </div>
        </header>
        <div className={styles.panelBody}>
          <form action={createModuleAction} className={styles.inlineFields}>
            <input type="hidden" name="course_id" value={course.id} />
            <label className={styles.field}>
              <span className={styles.label}>Título do módulo *</span>
              <input
                name="title"
                className={styles.input}
                placeholder="Ex.: Módulo 1 — Morfologia"
                required
                minLength={3}
              />
            </label>
            <button type="submit" className={styles.primaryButton}>
              <Plus size={13} aria-hidden="true" /> Criar módulo
            </button>
          </form>
        </div>
      </section>

      <section className={styles.dangerZone}>
        <h2 className={styles.dangerTitle}>Excluir curso</h2>
        <p className={styles.dangerText}>
          Esta ação remove o curso, todos os módulos, aulas, materiais e progresso dos
          alunos. Os vídeos continuam no Cloudflare Stream. Não há como desfazer.
        </p>
        <form action={deleteCourseAction}>
          <input type="hidden" name="course_id" value={course.id} />
          <ConfirmButton
            type="submit"
            className={styles.dangerButton}
            title="Excluir este curso?"
            message={`Excluir o curso "${course.title}" e todo o conteúdo dele?`}
          >
            <Trash2 size={13} aria-hidden="true" /> Excluir curso
          </ConfirmButton>
        </form>
      </section>
    </>
  )
}
