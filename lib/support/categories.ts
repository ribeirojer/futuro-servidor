export const supportCategories = [
  { id: 'access', label: 'Acesso e conta' },
  { id: 'payment', label: 'Pagamento ou pedido' },
  { id: 'content', label: 'Aulas e materiais' },
  { id: 'privacy', label: 'Privacidade e LGPD' },
  { id: 'other', label: 'Outro assunto' },
] as const

export type SupportCategory = (typeof supportCategories)[number]['id']

export const supportStatuses = [
  { id: 'open', label: 'Aberto' },
  { id: 'in_progress', label: 'Em andamento' },
  { id: 'resolved', label: 'Resolvido' },
  { id: 'closed', label: 'Fechado' },
] as const

export type SupportStatus = (typeof supportStatuses)[number]['id']

export function supportCategoryLabel(category: string) {
  return supportCategories.find((item) => item.id === category)?.label ?? 'Outro assunto'
}

export function supportStatusLabel(status: string) {
  return supportStatuses.find((item) => item.id === status)?.label ?? status
}

export function supportStatusTone(status: string): 'success' | 'warning' | 'neutral' | 'accent' {
  if (status === 'resolved') return 'success'
  if (status === 'in_progress') return 'accent'
  if (status === 'open') return 'warning'
  return 'neutral'
}
