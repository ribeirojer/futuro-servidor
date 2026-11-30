import type { Metadata } from 'next'
import Link from 'next/link'
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Package,
  Pencil,
  Plus,
  Save,
  TriangleAlert,
} from 'lucide-react'
import { requireAdmin } from '@/lib/auth/admin'
import { formatBRL } from '@/lib/format'
import {
  createExamAction,
  createProductAction,
  toggleProductAction,
  updateProductAction,
} from '@/lib/admin/product-actions'
import adminStyles from '@/components/admin/admin.module.css'
import styles from './produtos.module.css'

export const metadata: Metadata = {
  title: 'Produtos',
}

type ExamStatus = 'edital_aberto' | 'autorizado' | 'previsto'

type ExamRow = {
  id: string
  title: string
  slug: string
  board: string
  role_title: string
  salary_cents: number | null
  status: ExamStatus
  category: string
  description: string
  is_active: boolean
}

type LessonRow = {
  id: string
  published_at: string | null
}

type ModuleRow = {
  id: string
  lessons: LessonRow[] | null
}

type CourseRow = {
  id: string
  title: string
  slug: string
  order_index: number
  modules: ModuleRow[] | null
}

type ProductRow = {
  id: string
  exam_id: string
  title: string
  slug: string
  subtitle: string
  price_cents: number
  compare_at_cents: number | null
  installments: number
  access_days: number | null
  video_hours: number
  pdf_count: number
  mock_count: number
  display_order: number
  includes: unknown
  is_active: boolean
  exams: ExamRow | ExamRow[] | null
  courses: CourseRow[] | null
}

type ExamOption = {
  id: string
  title: string
  board: string
  status: ExamStatus
}

const examStatusLabels: Record<ExamStatus, string> = {
  edital_aberto: 'Edital aberto',
  autorizado: 'Autorizado',
  previsto: 'Previsto',
}

function first<T>(value: T | T[] | null): T | null {
  if (!value) return null
  return Array.isArray(value) ? (value[0] ?? null) : value
}

function includesFromJson(value: unknown) {
  if (!Array.isArray(value)) return []
  return value.filter((item): item is string => typeof item === 'string')
}

function ExamFields({ exam }: { exam?: ExamRow }) {
  return (
    <div className={adminStyles.formGrid}>
      <label className={adminStyles.field}>
        <span className={adminStyles.label}>Título do concurso *</span>
        <input
          name="exam_title"
          className={adminStyles.input}
          defaultValue={exam?.title ?? ''}
          placeholder="Ex.: Tribunal de Justiça — SP"
          required
          minLength={3}
        />
      </label>

      <label className={adminStyles.field}>
        <span className={adminStyles.label}>Slug do concurso *</span>
        <input
          name="exam_slug"
          className={adminStyles.input}
          defaultValue={exam?.slug ?? ''}
          placeholder="tj-sp-escrevente"
        />
        <span className={adminStyles.hint}>Opcional no cadastro; geramos a partir do título.</span>
      </label>

      <label className={adminStyles.field}>
        <span className={adminStyles.label}>Banca</span>
        <input
          name="board"
          className={adminStyles.input}
          defaultValue={exam?.board ?? ''}
          placeholder="Ex.: FCC"
        />
      </label>

      <label className={adminStyles.field}>
        <span className={adminStyles.label}>Cargo</span>
        <input
          name="role_title"
          className={adminStyles.input}
          defaultValue={exam?.role_title ?? ''}
          placeholder="Ex.: Escrevente Técnico Judiciário"
        />
      </label>

      <label className={adminStyles.field}>
        <span className={adminStyles.label}>Remuneração (R$)</span>
        <input
          name="salary"
          className={adminStyles.input}
          type="number"
          min={0}
          step="0.01"
          defaultValue={exam?.salary_cents ? (exam.salary_cents / 100).toFixed(2) : ''}
          placeholder="0,00"
        />
      </label>

      <label className={adminStyles.field}>
        <span className={adminStyles.label}>Situação do edital</span>
        <select
          name="status"
          className={adminStyles.select}
          defaultValue={exam?.status ?? 'previsto'}
        >
          {Object.entries(examStatusLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>

      <label className={adminStyles.field}>
        <span className={adminStyles.label}>Categoria</span>
        <input
          name="category"
          className={adminStyles.input}
          defaultValue={exam?.category ?? ''}
          placeholder="Ex.: Tribunais"
        />
      </label>

      <label className={`${adminStyles.field} ${adminStyles.fieldWide}`}>
        <span className={adminStyles.label}>Descrição do concurso</span>
        <textarea
          name="description"
          className={adminStyles.textarea}
          rows={3}
          defaultValue={exam?.description ?? ''}
          placeholder="Resumo do concurso, requisitos e foco do preparatório."
        />
      </label>
    </div>
  )
}

function ProductFields({ product }: { product?: ProductRow }) {
  return (
    <div className={adminStyles.formGrid}>
      <label className={adminStyles.field}>
        <span className={adminStyles.label}>Título do produto *</span>
        <input
          name="product_title"
          className={adminStyles.input}
          defaultValue={product?.title ?? ''}
          placeholder="Ex.: Tribunal de Justiça — SP"
          required
          minLength={3}
        />
      </label>

      <label className={adminStyles.field}>
        <span className={adminStyles.label}>Slug do produto *</span>
        <input
          name="product_slug"
          className={adminStyles.input}
          defaultValue={product?.slug ?? ''}
          placeholder="tj-sp-escrevente-completo"
        />
        <span className={adminStyles.hint}>Opcional; geramos a partir do título.</span>
      </label>

      <label className={`${adminStyles.field} ${adminStyles.fieldWide}`}>
        <span className={adminStyles.label}>Subtítulo</span>
        <input
          name="product_subtitle"
          className={adminStyles.input}
          defaultValue={product?.subtitle ?? ''}
          placeholder="Ex.: Preparatório completo do edital à posse"
        />
      </label>

      <label className={adminStyles.field}>
        <span className={adminStyles.label}>Preço no Pix (R$) *</span>
        <input
          name="price"
          className={adminStyles.input}
          type="number"
          min={0}
          step="0.01"
          defaultValue={product ? (product.price_cents / 100).toFixed(2) : ''}
          placeholder="0,00"
          required
        />
      </label>

      <label className={adminStyles.field}>
        <span className={adminStyles.label}>Preço comparativo (R$)</span>
        <input
          name="compare_at"
          className={adminStyles.input}
          type="number"
          min={0}
          step="0.01"
          defaultValue={
            product?.compare_at_cents ? (product.compare_at_cents / 100).toFixed(2) : ''
          }
          placeholder="Opcional"
        />
      </label>

      <label className={adminStyles.field}>
        <span className={adminStyles.label}>Parcelamento máximo</span>
        <input
          name="installments"
          className={adminStyles.input}
          type="number"
          min={1}
          max={24}
          step={1}
          defaultValue={product?.installments ?? 12}
          required
        />
      </label>

      <label className={adminStyles.field}>
        <span className={adminStyles.label}>Dias de acesso</span>
        <input
          name="access_days"
          className={adminStyles.input}
          type="number"
          min={1}
          step={1}
          defaultValue={product?.access_days ?? 365}
          placeholder="365"
        />
      </label>

      <label className={adminStyles.field}>
        <span className={adminStyles.label}>Horas de vídeo</span>
        <input
          name="video_hours"
          className={adminStyles.input}
          type="number"
          min={0}
          step={1}
          defaultValue={product?.video_hours ?? 0}
        />
      </label>

      <label className={adminStyles.field}>
        <span className={adminStyles.label}>Quantidade de PDFs</span>
        <input
          name="pdf_count"
          className={adminStyles.input}
          type="number"
          min={0}
          step={1}
          defaultValue={product?.pdf_count ?? 0}
        />
      </label>

      <label className={adminStyles.field}>
        <span className={adminStyles.label}>Simulados publicados (interno)</span>
        <input
          name="mock_count"
          className={adminStyles.input}
          type="number"
          min={0}
          step={1}
          defaultValue={product?.mock_count ?? 0}
        />
        <span className={adminStyles.hint}>
          Não aparece no site até a entrega de simulados existir.
        </span>
      </label>

      <label className={adminStyles.field}>
        <span className={adminStyles.label}>Ordem de exibição</span>
        <input
          name="display_order"
          className={adminStyles.input}
          type="number"
          min={0}
          step={1}
          defaultValue={product?.display_order ?? 0}
        />
      </label>

      <label className={`${adminStyles.field} ${adminStyles.fieldWide}`}>
        <span className={adminStyles.label}>O que está incluso</span>
        <textarea
          name="includes"
          className={adminStyles.textarea}
          rows={4}
          defaultValue={includesFromJson(product?.includes).join('\n')}
          placeholder={'Aulas em vídeo do edital completo\nPDFs por disciplina\nAtualizações do edital'}
        />
        <span className={adminStyles.hint}>Um item por linha.</span>
      </label>

      <label className={`${adminStyles.checkboxRow} ${adminStyles.fieldWide}`}>
        <input
          type="checkbox"
          name="product_is_active"
          defaultChecked={product ? product.is_active : true}
        />
        Produto ativo no catálogo
      </label>
    </div>
  )
}

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string; salvo?: string }>
}) {
  const { supabase } = await requireAdmin('/admin/produtos')
  const params = await searchParams

  const [{ data: products, error }, { data: exams }] = await Promise.all([
    supabase
      .from('products')
      .select(
        `
          id,
          exam_id,
          title,
          slug,
          subtitle,
          price_cents,
          compare_at_cents,
          installments,
          access_days,
          video_hours,
          pdf_count,
          mock_count,
          display_order,
          includes,
          is_active,
          exams ( id, title, slug, board, role_title, salary_cents, status, category, description, is_active ),
          courses ( id, title, slug, order_index, modules ( id, lessons ( id, published_at ) ) )
        `
      )
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: true })
      .returns<ProductRow[]>(),
    supabase
      .from('exams')
      .select('id, title, board, status')
      .order('title')
      .returns<ExamOption[]>(),
  ])

  if (error) {
    throw new Error('Não foi possível carregar os produtos.')
  }

  const productList = products ?? []
  const examList = exams ?? []
  const activeProducts = productList.filter((product) => product.is_active).length
  const totalCourses = productList.reduce(
    (total, product) => total + (product.courses?.length ?? 0),
    0
  )
  const productsWithoutCourses = productList.filter(
    (product) => (product.courses?.length ?? 0) === 0
  ).length

  return (
    <>
      <header className={adminStyles.pageHead}>
        <div>
          <span className={adminStyles.eyebrow}>CATÁLOGO</span>
          <h1 className={adminStyles.title}>Produtos</h1>
          <p className={adminStyles.description}>
            Gerencie concursos, preços, condições comerciais e vínculos com cursos. As
            alterações refletem no catálogo e na página pública do concurso.
          </p>
        </div>
      </header>

      {params.erro ? <p className={adminStyles.errorBox}>{params.erro}</p> : null}
      {params.salvo ? <p className={adminStyles.successBox}>{params.salvo}</p> : null}

      <section className={adminStyles.statsGrid} aria-label="Resumo do catálogo">
        <article className={adminStyles.statCard}>
          <span className={adminStyles.statIcon}>
            <Package size={15} aria-hidden="true" />
          </span>
          <strong className={adminStyles.statValue}>{productList.length}</strong>
          <span className={adminStyles.statLabel}>Produtos</span>
          <span className={adminStyles.statHint}>Pacotes comerciais cadastrados</span>
        </article>

        <article className={adminStyles.statCard}>
          <span className={adminStyles.statIcon}>
            <CheckCircle2 size={15} aria-hidden="true" />
          </span>
          <strong className={adminStyles.statValue}>{activeProducts}</strong>
          <span className={adminStyles.statLabel}>Ativos no catálogo</span>
          <span className={adminStyles.statHint}>Visíveis para compra</span>
        </article>

        <article className={adminStyles.statCard}>
          <span className={adminStyles.statIcon}>
            <BookOpen size={15} aria-hidden="true" />
          </span>
          <strong className={adminStyles.statValue}>{totalCourses}</strong>
          <span className={adminStyles.statLabel}>Cursos vinculados</span>
          <span className={adminStyles.statHint}>Somando todos os produtos</span>
        </article>

        <article className={adminStyles.statCard}>
          <span className={adminStyles.statIcon}>
            <TriangleAlert size={15} aria-hidden="true" />
          </span>
          <strong className={adminStyles.statValue}>{productsWithoutCourses}</strong>
          <span className={adminStyles.statLabel}>Sem curso</span>
          <span className={adminStyles.statHint}>Produtos que ainda precisam de conteúdo</span>
        </article>
      </section>

      <details className={`${adminStyles.disclosure} ${adminStyles.disclosureCard}`}>
        <summary>
          <Plus size={12} aria-hidden="true" /> Novo concurso
        </summary>
        <div className={adminStyles.panelBody}>
          <form action={createExamAction} className={adminStyles.form} aria-label="Novo concurso">
            <ExamFields />
            <div className={adminStyles.formActions}>
              <button type="submit" className={adminStyles.primaryButton}>
                <Plus size={14} aria-hidden="true" /> Criar concurso
              </button>
            </div>
          </form>
        </div>
      </details>

      <details className={`${adminStyles.disclosure} ${adminStyles.disclosureCard}`}>
        <summary>
          <Plus size={12} aria-hidden="true" /> Novo produto
        </summary>
        <div className={adminStyles.panelBody}>
          <form action={createProductAction} className={adminStyles.form} aria-label="Novo produto">
            <label className={`${adminStyles.field} ${adminStyles.fieldWide}`}>
              <span className={adminStyles.label}>Concurso *</span>
              <select name="exam_id" className={adminStyles.select} required defaultValue="">
                <option value="" disabled>
                  Selecione o concurso
                </option>
                {examList.map((exam) => (
                  <option key={exam.id} value={exam.id}>
                    {exam.title}
                    {exam.board ? ` — ${exam.board}` : ''}
                  </option>
                ))}
              </select>
              <span className={adminStyles.hint}>
                O concurso precisa existir antes do produto. Use “Novo concurso” acima.
              </span>
            </label>

            <ProductFields />

            <div className={adminStyles.formActions}>
              <button type="submit" className={adminStyles.primaryButton}>
                <Plus size={14} aria-hidden="true" /> Criar produto
              </button>
            </div>
          </form>
        </div>
      </details>

      {productList.length === 0 ? (
        <section className={adminStyles.panel}>
          <div className={adminStyles.emptyState}>
            <h2 className={adminStyles.emptyTitle}>Nenhum produto cadastrado.</h2>
            <p className={adminStyles.emptyText}>
              Crie um concurso e depois o produto comercial para publicar no catálogo.
            </p>
          </div>
        </section>
      ) : (
        <div className={styles.list}>
          {productList.map((product) => {
            const exam = first(product.exams)
            const courses = [...(product.courses ?? [])].sort(
              (a, b) => a.order_index - b.order_index
            )
            const modules = courses.reduce(
              (total, course) => total + (course.modules?.length ?? 0),
              0
            )
            const lessons = courses.reduce(
              (total, course) =>
                total +
                (course.modules ?? []).reduce(
                  (count, module) => count + (module.lessons?.length ?? 0),
                  0
                ),
              0
            )

            return (
              <article key={product.id} className={styles.product}>
                <div className={styles.productTop}>
                  <div className={styles.productIdentity}>
                    <span
                      className={`ds-badge ds-badge--${product.is_active ? 'success' : 'neutral'}`}
                    >
                      {product.is_active ? 'Ativo' : 'Inativo'}
                    </span>
                    <div>
                      <h2>{product.title}</h2>
                      <p>
                        {exam ? `${exam.title} · ${exam.role_title || 'Cargo não informado'}` : 'Concurso não encontrado'}
                        {exam ? ` · ${examStatusLabels[exam.status]}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className={styles.productActions}>
                    <Link
                      href={`/concursos/${product.slug}`}
                      target="_blank"
                      className={adminStyles.secondaryButton}
                    >
                      Ver página <ExternalLink size={12} aria-hidden="true" />
                    </Link>
                    <Link
                      href={`/admin/cursos?produto=${product.id}`}
                      className={adminStyles.secondaryButton}
                    >
                      Adicionar curso <Plus size={12} aria-hidden="true" />
                    </Link>
                    <form action={toggleProductAction}>
                      <input type="hidden" name="product_id" value={product.id} />
                      <input
                        type="hidden"
                        name="next"
                        value={product.is_active ? 'false' : 'true'}
                      />
                      <button type="submit" className={adminStyles.secondaryButton}>
                        {product.is_active ? 'Desativar' : 'Ativar'}
                      </button>
                    </form>
                  </div>
                </div>

                <dl className={styles.meta}>
                  <div>
                    <dt>Preço Pix</dt>
                    <dd>{formatBRL(product.price_cents)}</dd>
                  </div>
                  <div>
                    <dt>Comparativo</dt>
                    <dd>
                      {product.compare_at_cents
                        ? formatBRL(product.compare_at_cents)
                        : '—'}
                    </dd>
                  </div>
                  <div>
                    <dt>Parcelamento</dt>
                    <dd>{product.installments}x</dd>
                  </div>
                  <div>
                    <dt>Acesso</dt>
                    <dd>
                      {product.access_days ? `${product.access_days} dias` : 'Vitalício'}
                    </dd>
                  </div>
                </dl>

                <div className={styles.metrics}>
                  <span>{product.video_hours}h de vídeo</span>
                  <span>{product.pdf_count} PDFs</span>
                  <span>{courses.length} cursos</span>
                  <span>{modules} módulos</span>
                  <span>{lessons} aulas</span>
                  <span>Ordem {product.display_order}</span>
                </div>

                <div className={styles.courses}>
                  <span className={styles.coursesTitle}>Cursos vinculados</span>
                  {courses.length === 0 ? (
                    <p>
                      Nenhum curso vinculado.{' '}
                      <Link href={`/admin/cursos?produto=${product.id}`}>
                        Criar o primeiro curso
                      </Link>
                      .
                    </p>
                  ) : (
                    <ul>
                      {courses.map((course) => (
                        <li key={course.id}>
                          <Link href={`/admin/cursos/${course.id}`}>
                            <BookOpen size={13} aria-hidden="true" /> {course.title}
                          </Link>
                          <span>
                            {course.modules?.length ?? 0} módulo(s)
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <details className={styles.edit}>
                  <summary>
                    <Pencil size={12} aria-hidden="true" /> Editar produto e concurso
                  </summary>

                  <form
                    action={updateProductAction}
                    className={adminStyles.form}
                    aria-label={`Editar produto ${product.slug}`}
                  >
                    <input type="hidden" name="product_id" value={product.id} />
                    <input type="hidden" name="exam_id" value={product.exam_id} />

                    <h3 className={styles.formSection}>Concurso e edital</h3>
                    <ExamFields exam={exam ?? undefined} />

                    <h3 className={styles.formSection}>Produto comercial</h3>
                    <ProductFields product={product} />

                    <div className={adminStyles.formActions}>
                      <button type="submit" className={adminStyles.primaryButton}>
                        <Save size={14} aria-hidden="true" /> Salvar alterações
                      </button>
                    </div>
                  </form>
                </details>
              </article>
            )
          })}
        </div>
      )}

      <p className={styles.footerNote}>
        <ArrowRight size={13} aria-hidden="true" />
        Alterações de preço, descrição e status refletem no catálogo. Cursos, módulos e aulas
        continuam sendo editados em Cursos e aulas.
      </p>
    </>
  )
}
