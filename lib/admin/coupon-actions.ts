'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { requireAdmin } from '@/lib/auth/admin'
import { parseCouponDateEnd, parseCouponDateStart } from './coupons'

type CouponFields = {
  code: string
  value: number
  minTotalCents: number
  maxRedemptions: number | null
  validFrom: string
  validUntil: string | null
}

type ParseResult =
  | { ok: true; data: CouponFields }
  | { ok: false; error: string }

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? '').trim()
}

function fail(message: string): never {
  redirect(`/admin/cupons?erro=${encodeURIComponent(message)}`)
}

function success(message: string): never {
  redirect(`/admin/cupons?salvo=${encodeURIComponent(message)}`)
}

function parseFields(formData: FormData): ParseResult {
  const code = text(formData, 'code').toUpperCase()

  if (code.length < 3 || code.length > 32) {
    return { ok: false, error: 'O código deve ter entre 3 e 32 caracteres.' }
  }

  if (!/^[A-Z0-9]+(?:-[A-Z0-9]+)*$/.test(code)) {
    return {
      ok: false,
      error: 'Use apenas letras, números e hífens no código do cupom.',
    }
  }

  const value = Number(text(formData, 'value'))
  if (!Number.isInteger(value) || value < 1 || value > 100) {
    return { ok: false, error: 'O desconto deve ser um número inteiro entre 1 e 100.' }
  }

  const rawMinTotal = text(formData, 'min_total').replace(',', '.')
  const minTotal = Number(rawMinTotal || '0')
  if (!Number.isFinite(minTotal) || minTotal < 0) {
    return { ok: false, error: 'O valor mínimo não pode ser negativo.' }
  }

  const rawMax = text(formData, 'max_redemptions')
  let maxRedemptions: number | null = null
  if (rawMax) {
    const parsed = Number(rawMax)
    if (!Number.isInteger(parsed) || parsed < 1) {
      return { ok: false, error: 'O limite de usos deve ser um número inteiro positivo.' }
    }
    maxRedemptions = parsed
  }

  const rawValidFrom = text(formData, 'valid_from')
  if (!z.string().regex(/^\d{4}-\d{2}-\d{2}$/).safeParse(rawValidFrom).success) {
    return { ok: false, error: 'Informe a data inicial de validade.' }
  }

  const validFrom = parseCouponDateStart(rawValidFrom)
  if (!validFrom) {
    return { ok: false, error: 'A data inicial de validade é inválida.' }
  }

  const rawValidUntil = text(formData, 'valid_until')
  let validUntil: string | null = null
  if (rawValidUntil) {
    if (!z.string().regex(/^\d{4}-\d{2}-\d{2}$/).safeParse(rawValidUntil).success) {
      return { ok: false, error: 'A data final de validade é inválida.' }
    }

    validUntil = parseCouponDateEnd(rawValidUntil)
    if (!validUntil) {
      return { ok: false, error: 'A data final de validade é inválida.' }
    }

    if (new Date(validUntil).getTime() <= new Date(validFrom).getTime()) {
      return {
        ok: false,
        error: 'A data final precisa ser igual ou posterior à data inicial.',
      }
    }
  }

  return {
    ok: true,
    data: {
      code,
      value,
      minTotalCents: Math.round(minTotal * 100),
      maxRedemptions,
      validFrom,
      validUntil,
    },
  }
}

export async function createCouponAction(formData: FormData) {
  const { supabase } = await requireAdmin('/admin/cupons')
  const parsed = parseFields(formData)

  if (!parsed.ok) fail(parsed.error)

  const { error } = await supabase.from('coupons').insert({
    code: parsed.data.code,
    type: 'percent',
    value: parsed.data.value,
    min_total_cents: parsed.data.minTotalCents,
    max_redemptions: parsed.data.maxRedemptions,
    valid_from: parsed.data.validFrom,
    valid_until: parsed.data.validUntil,
    is_active: formData.get('is_active') === 'on',
  })

  if (error) {
    console.error('Falha ao criar cupom:', error)
    if (error.code === '23505') fail('Já existe um cupom com este código.')
    fail('Não foi possível criar o cupom. Revise os dados e tente novamente.')
  }

  revalidatePath('/admin/cupons')
  success('Cupom criado.')
}

export async function updateCouponAction(formData: FormData) {
  const { supabase } = await requireAdmin('/admin/cupons')
  const couponId = text(formData, 'couponId')

  if (!z.string().uuid().safeParse(couponId).success) {
    fail('Cupom inválido.')
  }

  const parsed = parseFields(formData)
  if (!parsed.ok) fail(parsed.error)

  const { data: current, error: currentError } = await supabase
    .from('coupons')
    .select('redemptions')
    .eq('id', couponId)
    .maybeSingle()

  if (currentError || !current) {
    fail('Cupom não encontrado.')
  }

  if (
    parsed.data.maxRedemptions !== null &&
    parsed.data.maxRedemptions < current.redemptions
  ) {
    fail('O limite de usos não pode ser menor que os resgates já registrados.')
  }

  const { error } = await supabase
    .from('coupons')
    .update({
      code: parsed.data.code,
      value: parsed.data.value,
      min_total_cents: parsed.data.minTotalCents,
      max_redemptions: parsed.data.maxRedemptions,
      valid_from: parsed.data.validFrom,
      valid_until: parsed.data.validUntil,
    })
    .eq('id', couponId)

  if (error) {
    console.error('Falha ao atualizar cupom:', error)
    if (error.code === '23505') fail('Já existe um cupom com este código.')
    fail('Não foi possível atualizar o cupom.')
  }

  revalidatePath('/admin/cupons')
  success('Cupom atualizado.')
}

export async function toggleCouponAction(formData: FormData) {
  const { supabase } = await requireAdmin('/admin/cupons')
  const couponId = text(formData, 'couponId')
  const next = formData.get('next') === 'true'

  if (!z.string().uuid().safeParse(couponId).success) {
    fail('Cupom inválido.')
  }

  const { data, error } = await supabase
    .from('coupons')
    .update({ is_active: next })
    .eq('id', couponId)
    .select('id')
    .maybeSingle()

  if (error || !data) {
    console.error('Falha ao alterar status do cupom:', error)
    fail('Não foi possível alterar o status do cupom.')
  }

  revalidatePath('/admin/cupons')
  success(next ? 'Cupom ativado.' : 'Cupom desativado.')
}
