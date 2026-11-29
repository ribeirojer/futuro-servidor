import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, BookOpen, CheckCircle2, Clock3, GraduationCap } from 'lucide-react'
import { StudentShell } from '@/components/student/student-shell'
import { requireUser } from '@/lib/auth/session'
import { formatDate } from '@/lib/format'
import { isEntitlementActive } from '@/lib/payments/entitlement'
import { createClient } from '@/lib/supabase/server'
import styles from '@/components/student/packages.module.css'

export const metadata: Metadata = {
  title: 'Meus pacotes',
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

export default async function MyPackagesPage() {
  const user = await requireUser('/app/meus-pacotes')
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
    <StudentShell
      user={{ name, email }}
      active="pacotes"
      section="Meus pacotes"
    >
      <div className={styles.header}>
        <div>
          <span className={styles.eyebrow}>SUA BIBLIOTECA</span>
          <h1 className={styles.title}>Meus pacotes.</h1>
          <p className={styles.lead}>
            Seus preparatórios, disciplinas e acesso ficam aqui. Continue de onde parou.
          </p>
        </div>
      </div>

      {active.length === 0 ? (
        <div className={styles.empty}>
          <GraduationCap size={28} color="#7fa6dd" aria-hidden="true" />
          <h2>Você ainda não tem um pacote ativo.</h2>
          <p>
            Escolha o preparatório do concurso que vai mudar sua carreira. O acesso é liberado
            após a confirmação do pagamento.
          </p>
          <Link href="/catalogo" className={styles.primary}>
            Ver preparatórios <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
      ) : (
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
                    <span className={styles.badge}>{exam?.board ?? 'PREPARATÓRIO'}</span>
                    <span className={styles.accessBadge}>ACESSO ATIVO</span>
                  </div>
                  <h2 className={styles.cardTitle}>{product.title}</h2>
                  <p className={styles.cardRole}>
                    {exam?.role_title ?? 'Preparatório completo'}
                  </p>
                </div>

                <div className={styles.meta}>
                  <Clock3 size={12} aria-hidden="true" /> Acesso até{' '}
                  {formatDate(entitlement.expires_at)}
                </div>

                <div className={styles.courseList}>
                  {courses.map(course => (
                    <Link
                      key={course.id}
                      href={`/app/curso/${course.id}`}
                      className={styles.courseRow}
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
                      className={styles.primary}
                    >
                      <CheckCircle2 size={14} aria-hidden="true" /> Continuar estudando
                    </Link>
                  ) : (
                    <span />
                  )}
                  <Link href={`/checkout/${product.slug}`} className={styles.secondary}>
                    Detalhes do pacote
                  </Link>
                </div>
              </article>
            )
          })}
        </div>
      )}

      <p className={styles.note}>
        Precisa de ajuda com um pagamento ou acesso? Fale com a gente pelo e-mail de suporte.
      </p>
    </StudentShell>
  )
}
