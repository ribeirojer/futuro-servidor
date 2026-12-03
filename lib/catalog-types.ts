export type CatalogStatus = 'EDITAL ABERTO' | 'AUTORIZADO' | 'PREVISTO'

export type CatalogIconName = 'shield' | 'book' | 'graduation' | 'file'

export type CatalogExam = {
  id: string
  slug: string
  status: CatalogStatus
  board: string
  category: string
  title: string
  role: string
  salary: string
  hours: number
  pdfs: number
  mocks: number
  price: string
  compareAt: string
  installment: string
  priceCents: number
  compareAtCents: number
  installments: number
  accessDays: number
  updatedAt?: string
  iconName: CatalogIconName
  subjects: string[]
  includes: string[]
}

const statusLabels: Record<CatalogStatus, string> = {
  'EDITAL ABERTO': 'Edital aberto',
  AUTORIZADO: 'Autorizado',
  PREVISTO: 'Previsto',
}

export const catalogStatusTone: Record<CatalogStatus, 'accent' | 'success' | 'neutral'> = {
  'EDITAL ABERTO': 'accent',
  AUTORIZADO: 'success',
  PREVISTO: 'neutral',
}

export function catalogStatusLabel(status: CatalogStatus) {
  return statusLabels[status]
}
