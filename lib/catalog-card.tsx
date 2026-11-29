import { Check, FileText, Video } from 'lucide-react'
import type { CourseCardData } from '@/components/patterns/course-card'
import { catalogStatusLabel, catalogStatusTone } from '@/lib/catalog-types'
import type { CatalogExam } from '@/lib/catalog-types'

const originalPrice = (price: string) => {
  const numericPrice = Number(price.replace('R$ ', '').replaceAll('.', '').replace(',', '.'))
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(numericPrice / 0.9)
}

export function toCourseCardData(exam: CatalogExam): CourseCardData {
  return {
    id: exam.id,
    status: catalogStatusLabel(exam.status),
    statusTone: catalogStatusTone[exam.status],
    board: exam.board,
    category: `${exam.category} · Preparatório completo`,
    title: exam.title,
    role: exam.role,
    salary: exam.salary,
    metrics: [
      { icon: <Video size={13} aria-hidden="true" />, label: <><b>{exam.hours}h</b> de vídeo</> },
      { icon: <FileText size={13} aria-hidden="true" />, label: <><b>{exam.pdfs}</b> PDFs</> },
      { icon: <Check size={13} aria-hidden="true" />, label: <><b>{exam.mocks}</b> simulados</> },
    ],
    price: exam.price,
    compareAt: exam.compareAt || originalPrice(exam.price),
    installment: exam.installment,
    href: `/concursos/${exam.slug}`,
  }
}
