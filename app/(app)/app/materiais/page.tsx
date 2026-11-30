import type { Metadata } from 'next'
import Link from 'next/link'
import {
  ArrowRight,
  Download,
  File,
  FileText,
  Library,
  Link2,
} from 'lucide-react'
import { PageHeader } from '@/components/patterns/page-header'
import { EmptyState } from '@/components/patterns/state-panel'
import { StudentShell } from '@/components/student/student-shell'
import { requireUser } from '@/lib/auth/session'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import styles from './materiais.module.css'

export const metadata: Metadata = {
  title: 'Materiais',
}

type ProductRow = {
  id: string
  title: string
  slug: string
}

type CourseRow = {
  id: string
  title: string
  products: ProductRow | ProductRow[] | null
}

type ModuleRow = {
  id: string
  title: string
  courses: CourseRow | CourseRow[] | null
}

type LessonRow = {
  id: string
  title: string
  modules: ModuleRow | ModuleRow[] | null
}

type MaterialRow = {
  id: string
  title: string
  storage_path: string
  kind: string
  size_bytes: number | null
  created_at: string
  lessons: LessonRow | LessonRow[] | null
}

type MaterialItem = {
  id: string
  title: string
  kind: string
  sizeBytes: number | null
  url: string | null
  lessonId: string
  lessonTitle: string
  moduleTitle: string
  courseId: string
  courseTitle: string
  productId: string
  productTitle: string
  productSlug: string
}

function first<T>(value: T | T[] | null): T | null {
  if (!value) return null
  return Array.isArray(value) ? (value[0] ?? null) : value
}

function formatBytes(bytes: number | null) {
  if (!bytes) return null
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`
}

function kindLabel(kind: string) {
  if (kind === 'pdf') return 'PDF'
  if (kind === 'link') return 'Link'
  return 'Arquivo'
}

function kindIcon(kind: string) {
  if (kind === 'pdf') return FileText
  if (kind === 'link') return Link2
  return File
}

export default async function MaterialsPage() {
  const user = await requireUser('/app/materiais')
  const supabase = await createClient()

  const [{ data: profile }, { data, error }] = await Promise.all([
    supabase.from('profiles').select('full_name, email').eq('id', user.id).maybeSingle(),
    supabase
      .from('lesson_materials')
      .select(
        `
          id,
          title,
          storage_path,
          kind,
          size_bytes,
          created_at,
          lessons (
            id,
            title,
            modules (
              id,
              title,
              courses (
                id,
                title,
                products ( id, title, slug )
              )
            )
          )
        `
      )
      .order('created_at', { ascending: false })
      .limit(500)
      .returns<MaterialRow[]>(),
  ])

  if (error) {
    throw new Error('Não foi possível carregar seus materiais.')
  }

  const name = profile?.full_name?.trim() || user.email?.split('@')[0] || 'Aluno'
  const email = profile?.email || user.email || ''

  const baseItems = (data ?? []).flatMap((material) => {
    const lesson = first(material.lessons)
    const moduleRow = first(lesson?.modules ?? null)
    const course = first(moduleRow?.courses ?? null)
    const product = first(course?.products ?? null)

    if (!lesson || !moduleRow || !course || !product) return []

    return [
      {
        id: material.id,
        title: material.title,
        kind: material.kind,
        sizeBytes: material.size_bytes,
        storagePath: material.storage_path,
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        moduleTitle: moduleRow.title,
        courseId: course.id,
        courseTitle: course.title,
        productId: product.id,
        productTitle: product.title,
        productSlug: product.slug,
      },
    ]
  })

  let items: MaterialItem[] = []

  if (baseItems.length > 0) {
    const admin = createAdminClient()
    const paths = [...new Set(baseItems.map((item) => item.storagePath))]
    const { data: signed, error: signedError } = await admin.storage
      .from('materials')
      .createSignedUrls(paths, 60 * 60)

    if (signedError) {
      console.error('Falha ao assinar materiais:', signedError)
    }

    const urlByPath = new Map(
      (signed ?? [])
        .filter((item) => item.signedUrl)
        .map((item) => [item.path, item.signedUrl as string])
    )

    items = baseItems.map((item) => ({
      id: item.id,
      title: item.title,
      kind: item.kind,
      sizeBytes: item.sizeBytes,
      url: urlByPath.get(item.storagePath) ?? null,
      lessonId: item.lessonId,
      lessonTitle: item.lessonTitle,
      moduleTitle: item.moduleTitle,
      courseId: item.courseId,
      courseTitle: item.courseTitle,
      productId: item.productId,
      productTitle: item.productTitle,
      productSlug: item.productSlug,
    }))
  }

  const groups = new Map<
    string,
    {
      id: string
      title: string
      slug: string
      courses: Map<string, { id: string; title: string; items: MaterialItem[] }>
    }
  >()

  for (const item of items) {
    const product =
      groups.get(item.productId) ??
      {
        id: item.productId,
        title: item.productTitle,
        slug: item.productSlug,
        courses: new Map(),
      }

    const course =
      product.courses.get(item.courseId) ??
      {
        id: item.courseId,
        title: item.courseTitle,
        items: [],
      }

    course.items.push(item)
    product.courses.set(item.courseId, course)
    groups.set(item.productId, product)
  }

  const productGroups = [...groups.values()]

  return (
    <StudentShell
      user={{ name, email }}
      active="materiais"
      section="Materiais"
      backHref="/app"
      backLabel="Voltar para a sala de estudos"
    >
      <PageHeader
        kicker="Biblioteca"
        title="Materiais"
        description="PDFs e arquivos das aulas dos seus pacotes ativos, reunidos em um só lugar."
        meta={
          <span>
            {items.length} {items.length === 1 ? 'material' : 'materiais'}
          </span>
        }
        actions={
          <Link href="/app/meus-pacotes" className="ds-button ds-button--secondary ds-button--sm">
            Meus pacotes <ArrowRight size={14} aria-hidden="true" />
          </Link>
        }
      />

      {items.length === 0 ? (
        <div className={styles.empty}>
          <EmptyState
            icon={<Library size={20} aria-hidden="true" />}
            title="Sua biblioteca ainda está vazia."
            description="Os PDFs e arquivos aparecem aqui quando estiverem disponíveis nas aulas dos seus pacotes ativos. Se você acabou de comprar, confirme se o acesso já foi liberado."
            action={
              <Link href="/app/meus-pacotes" className="ds-button ds-button--primary ds-button--sm">
                Ver meus pacotes <ArrowRight size={14} aria-hidden="true" />
              </Link>
            }
          />
        </div>
      ) : (
        <div className={styles.groups}>
          {productGroups.map((product) => (
            <section key={product.id} className={styles.group} aria-label={product.title}>
              <div className={styles.productHead}>
                <div>
                  <span className="ds-kicker">Preparatório</span>
                  <h2>{product.title}</h2>
                </div>
                <Link href={`/concursos/${product.slug}`} className={styles.productLink}>
                  Ver concurso <ArrowRight size={13} aria-hidden="true" />
                </Link>
              </div>

              {[...product.courses.values()].map((course) => (
                <div key={course.id} className={styles.course}>
                  <div className={styles.courseHead}>
                    <h3>{course.title}</h3>
                    <span>
                      {course.items.length}{' '}
                      {course.items.length === 1 ? 'material' : 'materiais'}
                    </span>
                  </div>

                  <div className={styles.list}>
                    {course.items.map((item) => {
                      const Icon = kindIcon(item.kind)
                      const size = formatBytes(item.sizeBytes)

                      return (
                        <article key={item.id} className={styles.material}>
                          <span className={styles.materialIcon}>
                            <Icon size={17} aria-hidden="true" />
                          </span>

                          <div className={styles.materialBody}>
                            <strong>{item.title}</strong>
                            <span>
                              {item.moduleTitle} · {item.lessonTitle}
                            </span>
                            <span className={styles.meta}>
                              {kindLabel(item.kind)}
                              {size ? ` · ${size}` : ''}
                            </span>
                          </div>

                          <div className={styles.materialActions}>
                            {item.url ? (
                              <a
                                href={item.url}
                                target="_blank"
                                rel="noreferrer"
                                className="ds-button ds-button--secondary ds-button--sm"
                              >
                                <Download size={14} aria-hidden="true" /> Baixar
                              </a>
                            ) : (
                              <span className={styles.unavailable}>Indisponível</span>
                            )}
                            <Link
                              href={`/app/curso/${item.courseId}/aula/${item.lessonId}`}
                              className={styles.lessonLink}
                            >
                              Ver aula
                            </Link>
                          </div>
                        </article>
                      )
                    })}
                  </div>
                </div>
              ))}
            </section>
          ))}

          <p className={styles.note}>
            Os links de download são temporários e expiram em 1 hora. Se um arquivo estiver
            indisponível, abra a aula correspondente ou fale com o suporte.
          </p>
        </div>
      )}
    </StudentShell>
  )
}
