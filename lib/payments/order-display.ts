import type { InternalOrderStatus } from './types'

export const orderStatusLabels: Record<InternalOrderStatus, string> = {
  pending: 'Aguardando pagamento',
  paid: 'Pago',
  failed: 'Falhou',
  expired: 'Expirado',
  refunded: 'Reembolsado',
  chargeback: 'Chargeback',
  cancelled: 'Cancelado',
}

export type OrderStatusTone = 'success' | 'warning' | 'neutral'

export const orderStatusTones: Record<InternalOrderStatus, OrderStatusTone> = {
  pending: 'warning',
  paid: 'success',
  failed: 'warning',
  expired: 'neutral',
  refunded: 'neutral',
  chargeback: 'warning',
  cancelled: 'neutral',
}

export function resolveOrderStatus(
  status: InternalOrderStatus,
  expiresAt: string | null,
  now = Date.now()
): InternalOrderStatus {
  if (status === 'pending' && expiresAt && new Date(expiresAt).getTime() < now) {
    return 'expired'
  }

  return status
}

const paymentMethodLabels: Record<string, string> = {
  pix: 'Pix',
  credit_card: 'Cartão',
  boleto: 'Boleto',
}

export function paymentMethodLabel(method: string) {
  return paymentMethodLabels[method] ?? method
}

const paymentStatusLabels: Record<string, string> = {
  approved: 'Aprovado',
  pending: 'Pendente',
  in_process: 'Em análise',
  in_mediation: 'Em mediação',
  rejected: 'Recusado',
  cancelled: 'Cancelado',
  refunded: 'Reembolsado',
  charged_back: 'Chargeback',
}

export function paymentStatusLabel(status: string) {
  return paymentStatusLabels[status] ?? status
}
