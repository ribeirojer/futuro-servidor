import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, BookOpen, Plus } from 'lucide-react'
import { createCourseAction } from '@/lib/admin/actions'
import { requireAdmin } from '@/lib/auth/admin'
import styles from '@/components/admin/admin.module.css'

export const metadata: Metadata = {
  title: 'Cursos',
}

type ProductRow = {
  id: string
  title: string
  exams: { title: string } | { title: string }[] | null
}

type CourseRow = {
  id: string
  title: string
  slug: string
  updated_at: string
  products:
    | { title: string; exams: { title: string } | { title: string }[] | null }
    | Array<{ title: string; exams: { title: string } | { title: string }[] | null }>
    | null
  modules: Array<{
    id: string
    lessons: Array<{ id: string; published_at: string | null }>
  }> | null
}

function first<T>(value: T | T[] | null): T | null {
  if (!value) return null
  return Array.isArray(value) ? (value[0] ?? null) : value
}

export default async function AdminCoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string; salvo?: string; produto?: string }>
}) {
  const { supabase } = await requireAdmin('/admin/cursos')
  const params = await searchParams

  const [{ data: products }, { data: courses }] = await Promise.all([
    supabase
      .from('products')
      .select('id, title, exams ( title )')
      .order('title'),
    supabase
      .from('courses')
      .select(
        `
          id,
          title,
          slug,
          updated_at,
          products ( title, exams ( title ) ),
          modules ( id, lessons ( id, published_at ) )
        `
      )
      .order('updated_at', { ascending: false }),
  ])

  const productList = (products ?? []) as ProductRow[]
  const courseList = (courses ?? []) as CourseRow[]
  const preselectedProduct = productList.some((product) => product.id === params.produto)
    ? params.produto
    : ''

  return (
    <>
      <header className={styles.pageHead}>
        <div>
          <span className={styles.eyebrow}>CATÁLOGO</span>
          <h1 className={styles.title}>Cursos e aulas</h1>
          <p className={styles.description}>
            Cada curso pertence a um produto. Crie o curso, adicione módulos e aulas e
            publique quando o conteúdo estiver pronto.
          </p>
        </div>
      </header>

      {params.erro && <p className={styles.errorBox}>{params.erro}</p>}
      {params.salvo && <p className={styles.successBox}>{params.salvo}</p>}

      <section className={`${styles.panel} ${styles.panelSpaced}`}>
        <header className={styles.panelHead}>
          <div>
            <h2 className={styles.panelTitle}>
              <Plus size={13} aria-hidden="true" /> Novo curso
            </h2>
            <p className={styles.panelText}>
              O curso herda o acesso do produto: quem compra o preparatório vê todas as
              aulas publicadas dele.
            </p>
          </div>
        </header>

        <div className={styles.panelBody}>
          {productList.length === 0 ? (
            <p className={styles.emptyText}>
              Nenhum produto cadastrado. Rode o seed ou cadastre um produto antes de criar
              o curso.
            </p>
          ) : (
            <form action={createCourseAction} className={styles.form}>
              <div className={styles.formGrid}>
                <label className={`${styles.field} ${styles.fieldWide}`}>
                  <span className={styles.label}>Produto *</span>
                  <select
                    name="product_id"
                    className={styles.select}
                    defaultValue={preselectedProduct}
                    required
                  >
                    <option value="">Selecione o preparatório</option>
                    {productList.map(product => {
                      const exam = first(product.exams)
                      return (
                        <option key={product.id} value={product.id}>
                          {exam?.title ? `${exam.title} — ` : ''}
                          {product.title}
                        </option>
                      )
                    })}
                  </select>
                </label>

                <label className={styles.field}>
                  <span className={styles.label}>Título do curso *</span>
                  <input
                    name="title"
                    className={styles.input}
                    placeholder="Ex.: Português para Investigador"
                    required
                    minLength={3}
                  />
                </label>

                <label className={styles.field}>
                  <span className={styles.label}>Slug</span>
                  <input
                    name="slug"
                    className={styles.input}
                    placeholder="portugues-para-investigador"
                  />
                  <span className={styles.hint}>
                    Opcional. Se ficar vazio, geramos a partir do título.
                  </span>
                </label>

                <label className={`${styles.field} ${styles.fieldWide}`}>
                  <span className={styles.label}>Descrição</span>
                  <textarea
                    name="description"
                    className={styles.textarea}
                    placeholder="O que o aluno encontra neste curso?"
                  />
                </label>
              </div>

              <div className={styles.formActions}>
                <button type="submit" className={styles.primaryButton}>
                  <Plus size={14} aria-hidden="true" /> Criar curso
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      <section className={styles.panel}>
        <header className={styles.panelHead}>
          <div>
            <h2 className={styles.panelTitle}>Todos os cursos</h2>
            <p className={styles.panelText}>
              {courseList.length} curso(s) cadastrado(s) no catálogo.
            </p>
          </div>
        </header>

        <div className={styles.panelBody}>
          {courseList.length === 0 ? (
            <div className={styles.emptyState}>
              <BookOpen size={24} color="var(--ds-text-subtle)" aria-hidden="true" />
              <h3 className={styles.emptyTitle}>Nenhum curso ainda.</h3>
              <p className={styles.emptyText}>
                Use o formulário acima para criar o primeiro curso do catálogo.
              </p>
            </div>
          ) : (
            <div className={styles.courseList}>
              {courseList.map(course => {
                const product = first(course.products)
                const exam = product ? first(product.exams) : null
                const modules = course.modules ?? []
                const lessons = modules.flatMap(module => module.lessons ?? [])
                const published = lessons.filter(lesson => lesson.published_at).length

                return (
                  <Link
                    key={course.id}
                    href={`/admin/cursos/${course.id}`}
                    className={styles.courseCard}
                  >
                    <div className={styles.courseTop}>
                      <h3 className={styles.courseName}>{course.title}</h3>
                      <p className={styles.courseMeta}>
                        {exam?.title && exam.title !== product?.title
                          ? `${exam.title} · `
                          : ''}
                        {product?.title ?? 'Produto não encontrado'}
                      </p>
                    </div>
                    <div className={styles.courseStats}>
                      <div className={styles.courseStat}>
                        <strong>{modules.length}</strong>
                        <span>Módulos</span>
                      </div>
                      <div className={styles.courseStat}>
                        <strong>{lessons.length}</strong>
                        <span>Aulas</span>
                      </div>
                      <div className={styles.courseStat}>
                        <strong>
                          {published}/{lessons.length}
                        </strong>
                        <span>Publicadas</span>
                      </div>
                      <ArrowRight size={15} color="var(--ds-primary)" aria-hidden="true" />
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
