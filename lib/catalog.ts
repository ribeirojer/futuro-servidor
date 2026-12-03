import 'server-only'

import { cache } from 'react'
import type { Database } from '@/lib/database.types'
import { demoExams } from '@/lib/catalog-demo'
import type { CatalogExam, CatalogIconName, CatalogStatus } from '@/lib/catalog-types'
import { formatBRL, formatInstallment } from '@/lib/format'
import { createPublicClient } from '@/lib/supabase/public'

type ExamRow = {
  title: string
  board: string
  role_title: string
  salary_cents: number | null
  status: Database['public']['Enums']['exam_status']
  category: string
}

type CourseRow = {
  title: string
  order_index: number
}

type CatalogRow = {
  id: string
  slug: string
  title: string
  price_cents: number
  compare_at_cents: number | null
  installments: number
  access_days: number | null
  video_hours: number
  pdf_count: number
  mock_count: number
  includes: unknown
  display_order: number
  updated_at: string
  exams: ExamRow | ExamRow[] | null
  courses: CourseRow[] | null
}

const statusMap: Record<Database['public']['Enums']['exam_status'], CatalogStatus> = {
  edital_aberto: 'EDITAL ABERTO',
  autorizado: 'AUTORIZADO',
  previsto: 'PREVISTO',
}

function iconFor(exam: ExamRow): CatalogIconName {
  const title = exam.title.toLocaleLowerCase('pt-BR')
  const role = exam.role_title.toLocaleLowerCase('pt-BR')

  if (title.includes('receita')) return 'file'
  if (title.includes('trf') || role.includes('analista')) return 'graduation'
  if (exam.category.toLocaleLowerCase('pt-BR').includes('administrativo')) return 'book'
  return 'shield'
}

function includesFromJson(value: unknown) {
  if (!Array.isArray(value)) return []
  return value.filter((item): item is string => typeof item === 'string')
}

export async function getCatalogExams(
  options: { fallback?: boolean } = {}
): Promise<CatalogExam[]> {
  const fallback = options.fallback ?? true

  try {
    const supabase = createPublicClient()
    const { data, error } = await supabase
      .from('products')
      .select(
        `
          id,
          slug,
          title,
          price_cents,
          compare_at_cents,
          installments,
          access_days,
          video_hours,
          pdf_count,
          mock_count,
          includes,
          display_order,
          updated_at,
          exams!inner ( title, board, role_title, salary_cents, status, category ),
          courses ( title, order_index )
        `
      )
      .eq('is_active', true)
      .order('display_order', { ascending: true })
      .returns<CatalogRow[]>()

    if (error) throw error
    if (!data?.length) return fallback ? demoExams : []

    const mapped = data.map((row): CatalogExam | null => {
      const exam = Array.isArray(row.exams) ? row.exams[0] : row.exams
      if (!exam) return null

      const compareCents = row.compare_at_cents ?? row.price_cents
      const subjects = [...(row.courses ?? [])]
        .sort((a, b) => a.order_index - b.order_index)
        .map(course => course.title)

      return {
        id: row.id,
        slug: row.slug,
        status: statusMap[exam.status],
        board: exam.board,
        category: exam.category,
        title: exam.title,
        role: exam.role_title,
        salary: exam.salary_cents ? formatBRL(exam.salary_cents) : 'A definir',
        hours: row.video_hours,
        pdfs: row.pdf_count,
        mocks: row.mock_count,
        price: formatBRL(row.price_cents),
        compareAt: formatBRL(compareCents),
        installment: formatInstallment(compareCents, row.installments),
        priceCents: row.price_cents,
        compareAtCents: compareCents,
        installments: row.installments,
        accessDays: row.access_days ?? 365,
        updatedAt: row.updated_at,
        iconName: iconFor(exam),
        subjects,
        includes: includesFromJson(row.includes),
      } satisfies CatalogExam
    })

    const valid = mapped.filter((item): item is CatalogExam => item !== null)
    return valid.length ? valid : fallback ? demoExams : []
  } catch (error) {
    console.error('Falha ao carregar o catálogo do Supabase:', error)
    return fallback ? demoExams : []
  }
}

export const getCatalogExamPage = cache(async (slug: string) => {
  const exams = await getCatalogExams()
  const exam = exams.find((item) => item.slug === slug) ?? null
  const related = exam
    ? [...exams]
        .filter((item) => item.slug !== exam.slug)
        .sort(
          (a, b) => Number(b.category === exam.category) - Number(a.category === exam.category)
        )
        .slice(0, 3)
    : []

  return { exam, related }
})
