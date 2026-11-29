import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, BookOpen, Clock3, GraduationCap } from 'lucide-react'
import { EmptyState } from '@/components/patterns/state-panel'
import { PageHeader } from '@/components/patterns/page-header'
import { SectionHeader } from '@/components/patterns/section-header'
import { StudentShell } from '@/components/student/student-shell'
import { requireUser } from '@/lib/auth/session'
import { formatDate } from '@/lib/format'
import { isEntitlementActive } from '@/lib/payments/entitlement'
import { createClient } from '@/lib/supabase/server'
import styles from '@/components/student/dashboard.module.css'

export const metadata: Metadata = {
  title: 'Sala de estudos',
}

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
  const active = (entitlements ?? []).filter(entitlement =>
    isEntitlementActive({
      expires_at: entitlement.expires_at,
      revoked_at: entitlement.revoked_at,
    })
  )

  return (
    <StudentShell user={{ name, email }} active="sala" section="Sala de estudos">
      <PageHeader
        kicker="Área do aluno"
        title="Sala de estudos"
        description="Seus preparatórios, cursos e próximos passos em um só lugar. Continue de onde parou."
        meta={
          <span>
            {active.length === 0
              ? 'Nenhum pacote ativo'
              : `${active.length} ${active.length === 1 ? 'pacote ativo' : 'pacotes ativos'}`}
          </span>
        }
        actions={
          <Link href="/catalogo" className="ds-button ds-button--secondary ds-button--sm">
            Explorar preparatórios <ArrowRight size={14} aria-hidden="true" />
          </Link>
        }
      />

      {active.length === 0 ? (
        <div style={{ marginTop: 24 }}>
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
        <section style={{ marginTop: 28 }} aria-label="Seus preparatórios">
          <SectionHeader
            kicker="Sua biblioteca"
            title="Seus preparatórios"
            description="Cada pacote reúne os cursos e materiais do concurso."
            meta={<span>{active.length === 1 ? '1 ativo' : `${active.length} ativos`}</span>}
            action={
              <Link href="/app/meus-pacotes" className="ds-button ds-button--ghost ds-button--sm">
                Ver meus pacotes <ArrowRight size={14} aria-hidden="true" />
              </Link>
            }
          />

          <div className={styles.grid}>
            {active.map(entitlement => {
              const product = Array.isArray(entitlement.products)
                ? entitlement.products[0]
                : entitlement.products

              if (!product) return null

              const exam = Array.isArray(product.exams) ? product.exams[0] : product.exams
              const courses = [...(product.courses ?? [])].sort(
                (a, b) => a.order_index - b.order_index
              )
              const firstCourse = courses[0]

              return (
                <article key={entitlement.id} className={styles.card}>
                  <div>
                    <div className={styles.cardTop}>
                      <span className="ds-badge ds-badge--neutral">
                        {exam?.board ?? 'Preparatório'}
                      </span>
                      <span className="ds-badge ds-badge--success">Acesso ativo</span>
                    </div>
                    <h2 className={styles.cardTitle}>{product.title}</h2>
                    <p className={styles.cardRole}>
                      {exam?.role_title ?? 'Preparatório completo'}
                    </p>
                  </div>

                  <span className={styles.access}>
                    <Clock3 size={12} aria-hidden="true" /> Acesso até{' '}
                    {formatDate(entitlement.expires_at)}
                  </span>

                  <div className={styles.courseList}>
                    {courses.map(course => (
                      <Link
                        key={course.id}
                        href={`/app/curso/${course.id}`}
                        className={styles.courseLink}
                      >
                        <span>
                          <BookOpen size={13} aria-hidden="true" /> {course.title}
                        </span>
                        <ArrowRight size={12} aria-hidden="true" />
                      </Link>
                    ))}
                  </div>

                  <div className={styles.actions}>
                    {firstCourse ? (
                      <Link
                        href={`/app/curso/${firstCourse.id}`}
                        className="ds-button ds-button--primary ds-button--sm"
                      >
                        Continuar estudando <ArrowRight size={14} aria-hidden="true" />
                      </Link>
                    ) : null}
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
      )}
    </StudentShell>
  )
}
