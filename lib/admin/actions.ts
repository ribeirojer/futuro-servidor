'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { requireAdmin } from '@/lib/auth/admin'
import { slugify } from '@/lib/admin/slug'

type ActionMessage = 'erro' | 'salvo'

function pathWithMessage(path: string, key: ActionMessage, message: string) {
  const separator = path.includes('?') ? '&' : '?'
  return `${path}${separator}${key}=${encodeURIComponent(message)}`
}

function fail(path: string, message: string): never {
  redirect(pathWithMessage(path, 'erro', message))
}

function success(path: string, message: string): never {
  redirect(pathWithMessage(path, 'salvo', message))
}

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? '').trim()
}

function optionalText(formData: FormData, key: string) {
  const value = text(formData, key)
  return value || null
}

function numberValue(formData: FormData, key: string, fallback = 0) {
  const parsed = Number(formData.get(key))
  return Number.isFinite(parsed) ? Math.trunc(parsed) : fallback
}

function checkboxValue(formData: FormData, key: string) {
  const value = formData.get(key)
  return value === 'on' || value === 'true' || value === '1'
}

function databaseError(error: { code?: string; message: string } | null) {
  if (!error) return null
  if (error.code === '23505') {
    return 'Já existe um registro com esse slug nesta seção.'
  }
  return 'Não foi possível salvar. Tente novamente.'
}

type AdminSupabase = Awaited<ReturnType<typeof requireAdmin>>['supabase']

function thumbnailPathFromUrl(url: string | null) {
  if (!url) return null
  const marker = '/storage/v1/object/public/thumbnails/'
  const index = url.indexOf(marker)
  if (index < 0) return null
  return decodeURIComponent(url.slice(index + marker.length))
}

async function removeLessonAssets(supabase: AdminSupabase, lessonIds: string[]) {
  if (lessonIds.length === 0) return

  const [{ data: lessons }, { data: materials }] = await Promise.all([
    supabase.from('lessons').select('thumbnail_url').in('id', lessonIds),
    supabase
      .from('lesson_materials')
      .select('storage_path')
      .in('lesson_id', lessonIds),
  ])

  const thumbnailPaths = (lessons ?? [])
    .map(lesson => thumbnailPathFromUrl(lesson.thumbnail_url))
    .filter((path): path is string => Boolean(path))
  const materialPaths = (materials ?? []).map(material => material.storage_path)

  await Promise.all([
    thumbnailPaths.length > 0
      ? supabase.storage.from('thumbnails').remove(thumbnailPaths)
      : Promise.resolve(),
    materialPaths.length > 0
      ? supabase.storage.from('materials').remove(materialPaths)
      : Promise.resolve(),
  ])
}

const slugSchema = z
  .string()
  .min(1, 'Informe o slug.')
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use apenas letras minúsculas, números e hífens.')

export async function createCourseAction(formData: FormData) {
  const { supabase } = await requireAdmin('/admin/cursos')
  const productId = text(formData, 'product_id')
  const title = text(formData, 'title')
  const description = text(formData, 'description')
  const rawSlug = text(formData, 'slug') || title
  const slug = slugify(rawSlug)

  if (!z.string().uuid().safeParse(productId).success) {
    fail('/admin/cursos', 'Escolha um produto para o curso.')
  }

  if (title.length < 3) {
    fail('/admin/cursos', 'O título precisa ter ao menos 3 caracteres.')
  }

  if (!slugSchema.safeParse(slug).success) {
    fail('/admin/cursos', 'O slug gerado é inválido. Informe um slug manual.')
  }

  const { data: lastCourse } = await supabase
    .from('courses')
    .select('order_index')
    .eq('product_id', productId)
    .order('order_index', { ascending: false })
    .limit(1)
    .maybeSingle()

  const { data, error } = await supabase
    .from('courses')
    .insert({
      product_id: productId,
      title,
      slug,
      description,
      order_index: (lastCourse?.order_index ?? -1) + 1,
    })
    .select('id')
    .single()

  if (error || !data) {
    fail('/admin/cursos', databaseError(error) ?? 'Não foi possível criar o curso.')
  }

  revalidatePath('/admin')
  revalidatePath('/admin/cursos')
  success(`/admin/cursos/${data.id}`, 'Curso criado.')
}

export async function updateCourseAction(formData: FormData) {
  const courseId = text(formData, 'course_id')
  const { supabase } = await requireAdmin(`/admin/cursos/${courseId}`)
  const title = text(formData, 'title')
  const slug = slugify(text(formData, 'slug') || title)
  const description = text(formData, 'description')
  const orderIndex = numberValue(formData, 'order_index')

  if (!z.string().uuid().safeParse(courseId).success) {
    fail('/admin/cursos', 'Curso inválido.')
  }

  if (title.length < 3 || !slugSchema.safeParse(slug).success) {
    fail(`/admin/cursos/${courseId}`, 'Confira o título e o slug do curso.')
  }

  const { error } = await supabase
    .from('courses')
    .update({
      title,
      slug,
      description,
      order_index: orderIndex,
      updated_at: new Date().toISOString(),
    })
    .eq('id', courseId)

  if (error) {
    fail(`/admin/cursos/${courseId}`, databaseError(error) ?? 'Não foi possível salvar o curso.')
  }

  revalidatePath('/admin/cursos')
  revalidatePath(`/admin/cursos/${courseId}`)
  revalidatePath(`/app/curso/${courseId}`)
  success(`/admin/cursos/${courseId}`, 'Curso atualizado.')
}

export async function deleteCourseAction(formData: FormData) {
  const courseId = text(formData, 'course_id')
  const { supabase } = await requireAdmin(`/admin/cursos/${courseId}`)

  if (!z.string().uuid().safeParse(courseId).success) {
    fail('/admin/cursos', 'Curso inválido.')
  }

  const { data: modules } = await supabase
    .from('modules')
    .select('id, lessons ( id )')
    .eq('course_id', courseId)

  const lessonIds = (modules ?? []).flatMap(module =>
    (module.lessons ?? []).map(lesson => lesson.id)
  )
  await removeLessonAssets(supabase, lessonIds)

  const { error } = await supabase.from('courses').delete().eq('id', courseId)

  if (error) {
    fail(`/admin/cursos/${courseId}`, 'Não foi possível excluir o curso.')
  }

  revalidatePath('/admin')
  revalidatePath('/admin/cursos')
  success('/admin/cursos', 'Curso excluído.')
}

export async function createModuleAction(formData: FormData) {
  const courseId = text(formData, 'course_id')
  const { supabase } = await requireAdmin(`/admin/cursos/${courseId}`)
  const title = text(formData, 'title')

  if (!z.string().uuid().safeParse(courseId).success || title.length < 3) {
    fail(`/admin/cursos/${courseId}`, 'Informe um título de módulo com ao menos 3 caracteres.')
  }

  const { data: lastModule } = await supabase
    .from('modules')
    .select('order_index')
    .eq('course_id', courseId)
    .order('order_index', { ascending: false })
    .limit(1)
    .maybeSingle()

  const { error } = await supabase.from('modules').insert({
    course_id: courseId,
    title,
    order_index: (lastModule?.order_index ?? -1) + 1,
  })

  if (error) {
    fail(`/admin/cursos/${courseId}`, 'Não foi possível criar o módulo.')
  }

  revalidatePath(`/admin/cursos/${courseId}`)
  success(`/admin/cursos/${courseId}`, 'Módulo criado.')
}

export async function updateModuleAction(formData: FormData) {
  const courseId = text(formData, 'course_id')
  const moduleId = text(formData, 'module_id')
  const { supabase } = await requireAdmin(`/admin/cursos/${courseId}`)
  const title = text(formData, 'title')
  const orderIndex = numberValue(formData, 'order_index')

  if (
    !z.string().uuid().safeParse(courseId).success ||
    !z.string().uuid().safeParse(moduleId).success ||
    title.length < 3
  ) {
    fail(`/admin/cursos/${courseId}`, 'Confira o título e a ordem do módulo.')
  }

  const { error } = await supabase
    .from('modules')
    .update({ title, order_index: orderIndex, updated_at: new Date().toISOString() })
    .eq('id', moduleId)
    .eq('course_id', courseId)

  if (error) {
    fail(`/admin/cursos/${courseId}`, 'Não foi possível salvar o módulo.')
  }

  revalidatePath(`/admin/cursos/${courseId}`)
  revalidatePath(`/app/curso/${courseId}`)
  success(`/admin/cursos/${courseId}`, 'Módulo atualizado.')
}

export async function deleteModuleAction(formData: FormData) {
  const courseId = text(formData, 'course_id')
  const moduleId = text(formData, 'module_id')
  const { supabase } = await requireAdmin(`/admin/cursos/${courseId}`)

  if (
    !z.string().uuid().safeParse(courseId).success ||
    !z.string().uuid().safeParse(moduleId).success
  ) {
    fail(`/admin/cursos/${courseId}`, 'Módulo inválido.')
  }

  const { data: moduleLessons } = await supabase
    .from('lessons')
    .select('id')
    .eq('module_id', moduleId)
  await removeLessonAssets(
    supabase,
    (moduleLessons ?? []).map(lesson => lesson.id)
  )

  const { error } = await supabase
    .from('modules')
    .delete()
    .eq('id', moduleId)
    .eq('course_id', courseId)

  if (error) {
    fail(`/admin/cursos/${courseId}`, 'Não foi possível excluir o módulo.')
  }

  revalidatePath(`/admin/cursos/${courseId}`)
  revalidatePath(`/app/curso/${courseId}`)
  success(`/admin/cursos/${courseId}`, 'Módulo excluído.')
}

export async function createLessonAction(formData: FormData) {
  const courseId = text(formData, 'course_id')
  const moduleId = text(formData, 'module_id')
  const { supabase } = await requireAdmin(`/admin/cursos/${courseId}`)
  const title = text(formData, 'title')
  const slug = slugify(text(formData, 'slug') || title)
  const description = text(formData, 'description')
  const durationMinutes = Math.max(0, numberValue(formData, 'duration_minutes'))
  const isFree = checkboxValue(formData, 'is_free')
  const published = checkboxValue(formData, 'published')

  if (
    !z.string().uuid().safeParse(courseId).success ||
    !z.string().uuid().safeParse(moduleId).success ||
    title.length < 3 ||
    !slugSchema.safeParse(slug).success
  ) {
    fail(`/admin/cursos/${courseId}`, 'Confira os dados da nova aula.')
  }

  const { data: lastLesson } = await supabase
    .from('lessons')
    .select('order_index')
    .eq('module_id', moduleId)
    .order('order_index', { ascending: false })
    .limit(1)
    .maybeSingle()

  const { data, error } = await supabase
    .from('lessons')
    .insert({
      module_id: moduleId,
      title,
      slug,
      description,
      duration_seconds: durationMinutes * 60,
      is_free: isFree,
      order_index: (lastLesson?.order_index ?? 0) + 1,
      published_at: published ? new Date().toISOString() : null,
    })
    .select('id')
    .single()

  if (error || !data) {
    fail(
      `/admin/cursos/${courseId}`,
      databaseError(error) ?? 'Não foi possível criar a aula.'
    )
  }

  revalidatePath(`/admin/cursos/${courseId}`)
  revalidatePath(`/app/curso/${courseId}`)
  success(`/admin/cursos/${courseId}/aulas/${data.id}`, 'Aula criada.')
}

export async function updateLessonAction(formData: FormData) {
  const courseId = text(formData, 'course_id')
  const lessonId = text(formData, 'lesson_id')
  const { supabase } = await requireAdmin(
    `/admin/cursos/${courseId}/aulas/${lessonId}`
  )
  const title = text(formData, 'title')
  const slug = slugify(text(formData, 'slug') || title)
  const description = text(formData, 'description')
  const durationMinutes = Math.max(0, numberValue(formData, 'duration_minutes'))
  const orderIndex = numberValue(formData, 'order_index')
  const isFree = checkboxValue(formData, 'is_free')
  const published = checkboxValue(formData, 'published')
  const publishedAt = optionalText(formData, 'published_at')

  if (
    !z.string().uuid().safeParse(courseId).success ||
    !z.string().uuid().safeParse(lessonId).success ||
    title.length < 3 ||
    !slugSchema.safeParse(slug).success
  ) {
    fail(
      `/admin/cursos/${courseId}/aulas/${lessonId}`,
      'Confira o título, slug e duração da aula.'
    )
  }

  const { data: current } = await supabase
    .from('lessons')
    .select('published_at')
    .eq('id', lessonId)
    .maybeSingle()

  const nextPublishedAt = published
    ? publishedAt || current?.published_at || new Date().toISOString()
    : null

  const { error } = await supabase
    .from('lessons')
    .update({
      title,
      slug,
      description,
      duration_seconds: durationMinutes * 60,
      order_index: orderIndex,
      is_free: isFree,
      published_at: nextPublishedAt,
      updated_at: new Date().toISOString(),
    })
    .eq('id', lessonId)

  if (error) {
    fail(
      `/admin/cursos/${courseId}/aulas/${lessonId}`,
      databaseError(error) ?? 'Não foi possível salvar a aula.'
    )
  }

  revalidatePath(`/admin/cursos/${courseId}`)
  revalidatePath(`/admin/cursos/${courseId}/aulas/${lessonId}`)
  revalidatePath(`/app/curso/${courseId}`)
  revalidatePath(`/app/curso/${courseId}/aula/${lessonId}`)
  success(`/admin/cursos/${courseId}/aulas/${lessonId}`, 'Aula atualizada.')
}

export async function toggleLessonPublishedAction(formData: FormData) {
  const courseId = text(formData, 'course_id')
  const lessonId = text(formData, 'lesson_id')
  const publish = checkboxValue(formData, 'publish')
  const { supabase } = await requireAdmin(`/admin/cursos/${courseId}`)

  if (
    !z.string().uuid().safeParse(courseId).success ||
    !z.string().uuid().safeParse(lessonId).success
  ) {
    fail(`/admin/cursos/${courseId}`, 'Aula inválida.')
  }

  const { error } = await supabase
    .from('lessons')
    .update({
      published_at: publish ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', lessonId)

  if (error) {
    fail(`/admin/cursos/${courseId}`, 'Não foi possível alterar a publicação.')
  }

  revalidatePath(`/admin/cursos/${courseId}`)
  revalidatePath(`/admin/cursos/${courseId}/aulas/${lessonId}`)
  revalidatePath(`/app/curso/${courseId}`)
  success(
    `/admin/cursos/${courseId}`,
    publish ? 'Aula publicada.' : 'Aula despublicada.'
  )
}

export async function deleteLessonAction(formData: FormData) {
  const courseId = text(formData, 'course_id')
  const lessonId = text(formData, 'lesson_id')
  const { supabase } = await requireAdmin(`/admin/cursos/${courseId}`)

  if (
    !z.string().uuid().safeParse(courseId).success ||
    !z.string().uuid().safeParse(lessonId).success
  ) {
    fail(`/admin/cursos/${courseId}`, 'Aula inválida.')
  }

  await removeLessonAssets(supabase, [lessonId])

  const { error } = await supabase.from('lessons').delete().eq('id', lessonId)

  if (error) {
    fail(
      `/admin/cursos/${courseId}/aulas/${lessonId}`,
      'Não foi possível excluir a aula.'
    )
  }

  revalidatePath(`/admin/cursos/${courseId}`)
  revalidatePath(`/app/curso/${courseId}`)
  success(`/admin/cursos/${courseId}`, 'Aula excluída.')
}

export type AssetActionResult = { ok: boolean; error?: string }

const streamUidSchema = z
  .string()
  .trim()
  .min(16)
  .max(64)
  .regex(/^[a-zA-Z0-9]+$/, 'UID do vídeo inválido.')

export async function setLessonStreamAction(
  lessonId: string,
  uid: string
): Promise<AssetActionResult> {
  const { supabase } = await requireAdmin()
  const parsedUid = streamUidSchema.safeParse(uid)

  if (!z.string().uuid().safeParse(lessonId).success || !parsedUid.success) {
    return { ok: false, error: 'UID do vídeo inválido.' }
  }

  const { data: lesson } = await supabase
    .from('lessons')
    .select('id, modules!inner ( course_id )')
    .eq('id', lessonId)
    .maybeSingle<{ id: string; modules: { course_id: string } | { course_id: string }[] }>()

  if (!lesson) return { ok: false, error: 'Aula não encontrada.' }

  const { error } = await supabase
    .from('lessons')
    .update({ stream_uid: parsedUid.data, updated_at: new Date().toISOString() })
    .eq('id', lessonId)

  if (error) return { ok: false, error: 'Não foi possível salvar o vídeo.' }

  const moduleRow = Array.isArray(lesson.modules) ? lesson.modules[0] : lesson.modules
  const courseId = moduleRow?.course_id

  revalidatePath(`/admin/cursos/${courseId}/aulas/${lessonId}`)
  revalidatePath(`/app/curso/${courseId}/aula/${lessonId}`)
  return { ok: true }
}

export async function setLessonThumbnailAction(
  lessonId: string,
  url: string
): Promise<AssetActionResult> {
  const { supabase } = await requireAdmin()
  const parsedUrl = z.string().url().safeParse(url)

  if (!z.string().uuid().safeParse(lessonId).success || !parsedUrl.success) {
    return { ok: false, error: 'Thumbnail inválida.' }
  }

  const { data: current } = await supabase
    .from('lessons')
    .select('thumbnail_url')
    .eq('id', lessonId)
    .maybeSingle()

  const { error } = await supabase
    .from('lessons')
    .update({ thumbnail_url: parsedUrl.data, updated_at: new Date().toISOString() })
    .eq('id', lessonId)

  if (error) return { ok: false, error: 'Não foi possível salvar a thumbnail.' }

  if (current?.thumbnail_url && current.thumbnail_url !== parsedUrl.data) {
    const oldPath = thumbnailPathFromUrl(current.thumbnail_url)
    if (oldPath) {
      await supabase.storage.from('thumbnails').remove([oldPath])
    }
  }

  revalidatePath(`/admin/cursos`)
  return { ok: true }
}

export async function addMaterialAction(input: {
  lessonId: string
  title: string
  storagePath: string
  sizeBytes: number
}): Promise<AssetActionResult> {
  const { supabase } = await requireAdmin()
  const parsedTitle = z.string().trim().min(2).max(120).safeParse(input.title)
  const expectedPrefix = `lessons/${input.lessonId}/`

  if (
    !z.string().uuid().safeParse(input.lessonId).success ||
    !parsedTitle.success ||
    !input.storagePath.startsWith(expectedPrefix) ||
    !Number.isFinite(input.sizeBytes) ||
    input.sizeBytes <= 0
  ) {
    return { ok: false, error: 'Dados do material inválidos.' }
  }

  const extension = input.storagePath.split('.').pop()?.toLowerCase()
  const kind = extension === 'pdf' ? 'pdf' : 'other'

  const { error } = await supabase.from('lesson_materials').insert({
    lesson_id: input.lessonId,
    title: parsedTitle.data,
    storage_path: input.storagePath,
    kind,
    size_bytes: input.sizeBytes,
  })

  if (error) return { ok: false, error: 'Não foi possível salvar o material.' }

  revalidatePath(`/admin/cursos`)
  return { ok: true }
}

export async function deleteMaterialAction(formData: FormData) {
  const courseId = text(formData, 'course_id')
  const lessonId = text(formData, 'lesson_id')
  const materialId = text(formData, 'material_id')
  const { supabase } = await requireAdmin(
    `/admin/cursos/${courseId}/aulas/${lessonId}`
  )

  if (!z.string().uuid().safeParse(materialId).success) {
    fail(`/admin/cursos/${courseId}/aulas/${lessonId}`, 'Material inválido.')
  }

  const { data: material } = await supabase
    .from('lesson_materials')
    .select('storage_path')
    .eq('id', materialId)
    .eq('lesson_id', lessonId)
    .maybeSingle()

  if (material?.storage_path) {
    await supabase.storage.from('materials').remove([material.storage_path])
  }

  const { error } = await supabase
    .from('lesson_materials')
    .delete()
    .eq('id', materialId)
    .eq('lesson_id', lessonId)

  if (error) {
    fail(
      `/admin/cursos/${courseId}/aulas/${lessonId}`,
      'Não foi possível excluir o material.'
    )
  }

  revalidatePath(`/admin/cursos/${courseId}/aulas/${lessonId}`)
  success(`/admin/cursos/${courseId}/aulas/${lessonId}`, 'Material removido.')
}
