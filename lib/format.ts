export function formatBRL(cents: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(cents / 100)
}

export function formatInstallment(cents: number, installments: number) {
  return `${installments}x de ${formatBRL(Math.round(cents / installments))}`
}
