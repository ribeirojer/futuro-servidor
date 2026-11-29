import type { Database } from '@/lib/database.types'

type CouponRow = Database['public']['Tables']['coupons']['Row']

export type CouponStatus = 'active' | 'scheduled' | 'expired' | 'exhausted' | 'inactive'

export const couponStatusLabels: Record<CouponStatus, string> = {
  active: 'Ativo',
  scheduled: 'Agendado',
  expired: 'Expirado',
  exhausted: 'Esgotado',
  inactive: 'Inativo',
}

export const couponStatusTones: Record<CouponStatus, 'success' | 'warning' | 'neutral'> = {
  active: 'success',
  scheduled: 'warning',
  expired: 'neutral',
  exhausted: 'warning',
  inactive: 'neutral',
}

export function getCouponStatus(
  coupon: Pick<CouponRow, 'is_active' | 'valid_from' | 'valid_until' | 'max_redemptions' | 'redemptions'>,
  now = Date.now()
): CouponStatus {
  if (!coupon.is_active) return 'inactive'
  if (new Date(coupon.valid_from).getTime() > now) return 'scheduled'
  if (coupon.valid_until && new Date(coupon.valid_until).getTime() <= now) return 'expired'
  if (coupon.max_redemptions !== null && coupon.redemptions >= coupon.max_redemptions) {
    return 'exhausted'
  }

  return 'active'
}

const dateParts = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Sao_Paulo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

function datePart(parts: Intl.DateTimeFormatPart[], type: Intl.DateTimeFormatPartTypes) {
  return parts.find((part) => part.type === type)?.value ?? ''
}

export function toDateInput(value: string) {
  const parts = dateParts.formatToParts(new Date(value))
  return `${datePart(parts, 'year')}-${datePart(parts, 'month')}-${datePart(parts, 'day')}`
}

export function todayInput() {
  return toDateInput(new Date().toISOString())
}

export function parseCouponDateStart(value: string) {
  const parsed = new Date(`${value}T00:00:00-03:00`)
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString()
}

export function parseCouponDateEnd(value: string) {
  const parsed = new Date(`${value}T23:59:59-03:00`)
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString()
}
