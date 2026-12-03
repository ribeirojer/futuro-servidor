export function formatBRL(cents: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(cents / 100)
}

export function formatInstallment(cents: number, installments: number) {
  return `${installments}x de ${formatBRL(Math.round(cents / installments))}`
}

export function formatCount(count: number, singular: string, plural: string) {
  return `${count} ${count === 1 ? singular : plural}`
}

export function formatDuration(seconds: number) {
  if (!seconds) return '0 min'

  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `${minutes} min`

  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60

  return rest ? `${hours}h ${String(rest).padStart(2, '0')}min` : `${hours}h`
}

export function formatDate(value: string | null) {
  if (!value) return 'acesso vitalício'

  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'long',
  }).format(new Date(value))
}
