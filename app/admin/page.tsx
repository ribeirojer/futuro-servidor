import type { Metadata } from 'next'
import Link from 'next/link'
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FileText,
  Layers3,
  Plus,
  Star,
} from 'lucide-react'
import { requireAdmin } from '@/lib/auth/admin'
import styles from '@/components/admin/admin.module.css'

export const metadata: Metadata = {
  title: 'Visão geral',
}

type CourseRow = {
  id: string
  title: string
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

export default async function AdminDashboardPage() {
  const { supabase } = await requireAdmin()

  const [
    { count: courseCount },
    { count: moduleCount },
    { count: lessonCount },
    { count: publishedCount },
    { count: pendingReviews },
    { data: courses },
  ] = await Promise.all([
    supabase.from('courses').select('*', { count: 'exact', head: true }),
    supabase.from('modules').select('*', { count: 'exact', head: true }),
    supabase.from('lessons').select('*', { count: 'exact', head: true }),
    supabase
      .from('lessons')
      .select('*', { count: 'exact', head: true })
      .not('published_at', 'is', null),
    supabase
      .from('product_reviews')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'pending'),
    supabase
      .from('courses')
      .select(
        `
          id,
          title,
          updated_at,
          products ( title, exams ( title ) ),
          modules ( id, lessons ( id, published_at ) )
        `
      )
      .order('updated_at', { ascending: false })
      .limit(6),
  ])

  const recentCourses = (courses ?? []) as CourseRow[]
  const totalLessons = lessonCount ?? 0
  const publishedLessons = publishedCount ?? 0
  const publishedPercent = totalLessons
    ? Math.round((publishedLessons / totalLessons) * 100)
    : 0

  return (
    <>
      <header className={styles.pageHead}>
        <div>
          <span className={styles.eyebrow}>OPERAÇÃO DE CONTEÚDO</span>
          <h1 className={styles.title}>Painel de conteúdo</h1>
          <p className={styles.description}>
            Cadastre cursos, módulos e aulas, envie vídeos e materiais e publique o
            preparatório sem tocar no banco.
          </p>
        </div>
        <div className={styles.headActions}>
          <Link href="/admin/cursos" className={styles.primaryButton}>
            <Plus size={14} aria-hidden="true" /> Gerenciar cursos
          </Link>
        </div>
      </header>

      <section className={styles.statsGrid} aria-label="Resumo do catálogo">
        <article className={styles.statCard}>
          <span className={styles.statIcon}>
            <BookOpen size={15} aria-hidden="true" />
          </span>
          <strong className={styles.statValue}>{courseCount ?? 0}</strong>
          <span className={styles.statLabel}>Cursos</span>
          <span className={styles.statHint}>Cursos vinculados aos produtos ativos</span>
        </article>

        <article className={styles.statCard}>
          <span className={styles.statIcon}>
            <Layers3 size={15} aria-hidden="true" />
          </span>
          <strong className={styles.statValue}>{moduleCount ?? 0}</strong>
          <span className={styles.statLabel}>Módulos</span>
          <span className={styles.statHint}>Organização sequencial do conteúdo</span>
        </article>

        <article className={styles.statCard}>
          <span className={styles.statIcon}>
            <FileText size={15} aria-hidden="true" />
          </span>
          <strong className={styles.statValue}>{totalLessons}</strong>
          <span className={styles.statLabel}>Aulas cadastradas</span>
          <span className={styles.statHint}>Inclui rascunhos ainda não publicados</span>
        </article>

        <article className={styles.statCard}>
          <span className={styles.statIcon}>
            <CheckCircle2 size={15} aria-hidden="true" />
          </span>
          <strong className={styles.statValue}>{publishedLessons}</strong>
          <span className={styles.statLabel}>Aulas publicadas</span>
          <span className={styles.statHint}>{publishedPercent}% do total visível aos alunos</span>
        </article>
      </section>

      {pendingReviews ? (
        <Link href="/admin/avaliacoes" className={styles.reviewCallout}>
          <span>
            <Star size={14} aria-hidden="true" /> {pendingReviews}{' '}
            {pendingReviews === 1 ? 'avaliação aguardando' : 'avaliações aguardando'} moderação
          </span>
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      ) : null}

      <section className={styles.panel}>
        <header className={styles.panelHead}>
          <div>
            <h2 className={styles.panelTitle}>Cursos recentes</h2>
            <p className={styles.panelText}>
              Últimos cursos atualizados. Abra um curso para editar módulos, aulas e
              arquivos.
            </p>
          </div>
          <Link href="/admin/cursos" className={styles.secondaryButton}>
            Ver todos <ArrowRight size={13} aria-hidden="true" />
          </Link>
        </header>

        <div className={styles.panelBody}>
          {recentCourses.length === 0 ? (
            <div className={styles.emptyState}>
              <h3 className={styles.emptyTitle}>Nenhum curso cadastrado ainda.</h3>
              <p className={styles.emptyText}>
                Crie o primeiro curso a partir de um dos produtos do catálogo para
                começar a montar a grade de aulas.
              </p>
              <Link href="/admin/cursos" className={styles.primaryButton}>
                Criar curso
              </Link>
            </div>
          ) : (
            <div className={styles.courseList}>
              {recentCourses.map(course => {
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
                        <strong>{published}</strong>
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
