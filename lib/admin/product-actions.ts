'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { requireAdmin } from '@/lib/auth/admin'
import { slugify } from '@/lib/admin/slug'

type ExamStatus = 'edital_aberto' | 'autorizado' | 'previsto'

type ExamFields = {
  title: string
  slug: string
  board: string
  roleTitle: string
  salaryCents: number | null
  status: ExamStatus
  category: string
  description: string
}

type ProductFields = {
  title: string
  slug: string
  subtitle: string
  priceCents: number
  compareAtCents: number | null
  installments: number
  accessDays: number | null
  videoHours: number
  pdfCount: number
  mockCount: number
  displayOrder: number
  includes: string[]
  isActive: boolean
}

const slugSchema = z
  .string()
  .min(1)
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use apenas letras minúsculas, números e hífens.')

const examStatuses: ExamStatus[] = ['edital_aberto', 'autorizado', 'previsto']

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? '').trim()
}

function checkbox(formData: FormData, key: string) {
  const value = formData.get(key)
  return value === 'on' || value === 'true' || value === '1'
}

function fail(message: string): never {
  redirect(`/admin/produtos?erro=${encodeURIComponent(message)}`)
}

function success(message: string): never {
  redirect(`/admin/produtos?salvo=${encodeURIComponent(message)}`)
}

function parseMoney(value: string) {
  const normalized = value.trim().replace(',', '.')
  if (!normalized) return null
  const parsed = Number(normalized)
  if (!Number.isFinite(parsed) || parsed < 0) return null
  return Math.round(parsed * 100)
}

function parseInteger(value: string, fallback: number | null = null) {
  if (!value) return fallback
  const parsed = Number(value)
  return Number.isInteger(parsed) ? parsed : null
}

function parseExam(formData: FormData): { ok: true; data: ExamFields } | { ok: false; error: string } {
  const title = text(formData, 'exam_title')
  const rawSlug = text(formData, 'exam_slug') || title
  const slug = slugify(rawSlug)
  const status = text(formData, 'status') as ExamStatus
  const rawSalary = text(formData, 'salary')
  const salaryCents = rawSalary ? parseMoney(rawSalary) : null

  if (title.length < 3) {
    return { ok: false, error: 'O título do concurso precisa ter ao menos 3 caracteres.' }
  }

  if (!slugSchema.safeParse(slug).success) {
    return { ok: false, error: 'O slug do concurso é inválido. Informe outro.' }
  }

  if (!examStatuses.includes(status)) {
    return { ok: false, error: 'Escolha uma situação válida para o concurso.' }
  }

  if (rawSalary && salaryCents === null) {
    return { ok: false, error: 'A remuneração informada é inválida.' }
  }

  return {
    ok: true,
    data: {
      title,
      slug,
      board: text(formData, 'board'),
      roleTitle: text(formData, 'role_title'),
      salaryCents,
      status,
      category: text(formData, 'category'),
      description: text(formData, 'description'),
    },
  }
}

function parseProduct(
  formData: FormData
): { ok: true; data: ProductFields } | { ok: false; error: string } {
  const title = text(formData, 'product_title')
  const rawSlug = text(formData, 'product_slug') || title
  const slug = slugify(rawSlug)
  const priceCents = parseMoney(text(formData, 'price'))
  const rawCompareAt = text(formData, 'compare_at')
  const compareAtCents = rawCompareAt ? parseMoney(rawCompareAt) : null
  const installments = parseInteger(text(formData, 'installments'))
  const rawAccessDays = text(formData, 'access_days')
  const accessDays = parseInteger(rawAccessDays)
  const videoHours = parseInteger(text(formData, 'video_hours'), 0)
  const pdfCount = parseInteger(text(formData, 'pdf_count'), 0)
  const mockCount = parseInteger(text(formData, 'mock_count'), 0)
  const displayOrder = parseInteger(text(formData, 'display_order'), 0)

  if (title.length < 3) {
    return { ok: false, error: 'O título do produto precisa ter ao menos 3 caracteres.' }
  }

  if (!slugSchema.safeParse(slug).success) {
    return { ok: false, error: 'O slug do produto é inválido. Informe outro.' }
  }

  if (priceCents === null) {
    return { ok: false, error: 'Informe um preço válido.' }
  }

  if (rawCompareAt && compareAtCents === null) {
    return { ok: false, error: 'O preço comparativo é inválido.' }
  }

  if (compareAtCents !== null && compareAtCents < priceCents) {
    return { ok: false, error: 'O preço comparativo não pode ser menor que o preço.' }
  }

  if (installments === null || installments < 1 || installments > 24) {
    return { ok: false, error: 'O parcelamento deve ser um número entre 1 e 24.' }
  }

  if (rawAccessDays && (accessDays === null || accessDays < 1)) {
    return { ok: false, error: 'Os dias de acesso devem ser um número positivo.' }
  }

  if (
    videoHours === null ||
    videoHours < 0 ||
    pdfCount === null ||
    pdfCount < 0 ||
    mockCount === null ||
    mockCount < 0 ||
    displayOrder === null ||
    displayOrder < 0
  ) {
    return { ok: false, error: 'Revise os números de horas, PDFs, simulados e ordem.' }
  }

  const includes = text(formData, 'includes')
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean)

  return {
    ok: true,
    data: {
      title,
      slug,
      subtitle: text(formData, 'product_subtitle'),
      priceCents,
      compareAtCents,
      installments,
      accessDays,
      videoHours,
      pdfCount,
      mockCount,
      displayOrder,
      includes,
      isActive: checkbox(formData, 'product_is_active'),
    },
  }
}

function revalidateCatalog(slugs: string[] = []) {
  revalidatePath('/admin/produtos')
  revalidatePath('/')
  revalidatePath('/catalogo')
  revalidatePath('/concursos')

  for (const slug of new Set(slugs.filter(Boolean))) {
    revalidatePath(`/concursos/${slug}`)
  }
}

export async function createExamAction(formData: FormData) {
  const { supabase } = await requireAdmin('/admin/produtos')
  const parsed = parseExam(formData)

  if (!parsed.ok) fail(parsed.error)

  const { error } = await supabase.from('exams').insert({
    title: parsed.data.title,
    slug: parsed.data.slug,
    board: parsed.data.board,
    role_title: parsed.data.roleTitle,
    salary_cents: parsed.data.salaryCents,
    status: parsed.data.status,
    category: parsed.data.category,
    description: parsed.data.description,
  })

  if (error) {
    console.error('Falha ao criar concurso:', error)
    if (error.code === '23505') fail('Já existe um concurso com este slug.')
    fail('Não foi possível criar o concurso.')
  }

  revalidateCatalog()
  success('Concurso criado. Agora cadastre o produto comercial.')
}

export async function createProductAction(formData: FormData) {
  const { supabase } = await requireAdmin('/admin/produtos')
  const examId = text(formData, 'exam_id')
  const parsed = parseProduct(formData)

  if (!z.string().uuid().safeParse(examId).success) {
    fail('Escolha o concurso do produto.')
  }

  if (!parsed.ok) fail(parsed.error)

  const { data: exam } = await supabase
    .from('exams')
    .select('id')
    .eq('id', examId)
    .maybeSingle()

  if (!exam) fail('Concurso não encontrado.')

  const { error } = await supabase.from('products').insert({
    exam_id: examId,
    title: parsed.data.title,
    slug: parsed.data.slug,
    subtitle: parsed.data.subtitle,
    price_cents: parsed.data.priceCents,
    compare_at_cents: parsed.data.compareAtCents,
    installments: parsed.data.installments,
    access_days: parsed.data.accessDays,
    video_hours: parsed.data.videoHours,
    pdf_count: parsed.data.pdfCount,
    mock_count: parsed.data.mockCount,
    display_order: parsed.data.displayOrder,
    includes: parsed.data.includes,
    is_active: parsed.data.isActive,
  })

  if (error) {
    console.error('Falha ao criar produto:', error)
    if (error.code === '23505') fail('Já existe um produto com este slug.')
    fail('Não foi possível criar o produto.')
  }

  revalidateCatalog([parsed.data.slug])
  success('Produto criado.')
}

export async function updateProductAction(formData: FormData) {
  const { supabase } = await requireAdmin('/admin/produtos')
  const productId = text(formData, 'product_id')
  const parsedExam = parseExam(formData)
  const parsedProduct = parseProduct(formData)

  if (!z.string().uuid().safeParse(productId).success) {
    fail('Produto inválido.')
  }

  if (!parsedExam.ok) fail(parsedExam.error)
  if (!parsedProduct.ok) fail(parsedProduct.error)

  const { data: current, error: currentError } = await supabase
    .from('products')
    .select('slug, exam_id')
    .eq('id', productId)
    .maybeSingle()

  if (currentError || !current) {
    fail('Produto não encontrado.')
  }

  const { error: examError } = await supabase
    .from('exams')
    .update({
      title: parsedExam.data.title,
      slug: parsedExam.data.slug,
      board: parsedExam.data.board,
      role_title: parsedExam.data.roleTitle,
      salary_cents: parsedExam.data.salaryCents,
      status: parsedExam.data.status,
      category: parsedExam.data.category,
      description: parsedExam.data.description,
    })
    .eq('id', current.exam_id)

  if (examError) {
    console.error('Falha ao atualizar concurso:', examError)
    if (examError.code === '23505') fail('Já existe um concurso com este slug.')
    fail('Não foi possível atualizar o concurso.')
  }

  const { error: productError } = await supabase
    .from('products')
    .update({
      title: parsedProduct.data.title,
      slug: parsedProduct.data.slug,
      subtitle: parsedProduct.data.subtitle,
      price_cents: parsedProduct.data.priceCents,
      compare_at_cents: parsedProduct.data.compareAtCents,
      installments: parsedProduct.data.installments,
      access_days: parsedProduct.data.accessDays,
      video_hours: parsedProduct.data.videoHours,
      pdf_count: parsedProduct.data.pdfCount,
      mock_count: parsedProduct.data.mockCount,
      display_order: parsedProduct.data.displayOrder,
      includes: parsedProduct.data.includes,
      is_active: parsedProduct.data.isActive,
    })
    .eq('id', productId)

  if (productError) {
    console.error('Falha ao atualizar produto:', productError)
    if (productError.code === '23505') fail('Já existe um produto com este slug.')
    fail('Não foi possível atualizar o produto.')
  }

  revalidateCatalog([current.slug, parsedProduct.data.slug])
  success('Produto e concurso atualizados.')
}

export async function toggleProductAction(formData: FormData) {
  const { supabase } = await requireAdmin('/admin/produtos')
  const productId = text(formData, 'product_id')
  const next = formData.get('next') === 'true'

  if (!z.string().uuid().safeParse(productId).success) {
    fail('Produto inválido.')
  }

  const { data, error } = await supabase
    .from('products')
    .update({ is_active: next })
    .eq('id', productId)
    .select('slug')
    .maybeSingle()

  if (error || !data) {
    console.error('Falha ao alterar status do produto:', error)
    fail('Não foi possível alterar o status do produto.')
  }

  revalidateCatalog([data.slug])
  success(next ? 'Produto ativado.' : 'Produto desativado.')
}
