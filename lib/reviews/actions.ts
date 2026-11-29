'use server'

import { revalidatePath } from 'next/cache'
import { getOptionalUser } from '@/lib/auth/session'
import { createClient } from '@/lib/supabase/server'

export type ReviewActionState = {
  error?: string
  success?: boolean
  message?: string
}

export async function submitProductReview(
  _previousState: ReviewActionState,
  formData: FormData
): Promise<ReviewActionState> {
  const user = await getOptionalUser()

  if (!user) {
    return { error: 'Entre na sua conta para enviar uma avaliação.' }
  }

  const productId = String(formData.get('productId') ?? '').trim()
  const courseId = String(formData.get('courseId') ?? '').trim()
  const productSlug = String(formData.get('productSlug') ?? '').trim()
  const rating = Number(formData.get('rating'))
  const title = String(formData.get('title') ?? '').trim()
  const body = String(formData.get('body') ?? '').trim()

  if (!productId || !courseId) {
    return { error: 'Não foi possível identificar o preparatório.' }
  }

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { error: 'Escolha uma nota de 1 a 5 estrelas.' }
  }

  if (body.length < 20) {
    return { error: 'Escreva pelo menos 20 caracteres para contextualizar sua avaliação.' }
  }

  if (body.length > 2000) {
    return { error: 'A avaliação deve ter no máximo 2.000 caracteres.' }
  }

  if (title.length > 120) {
    return { error: 'O título deve ter no máximo 120 caracteres.' }
  }

  const supabase = await createClient()
  const { error } = await supabase.from('product_reviews').upsert(
    {
      product_id: productId,
      user_id: user.id,
      rating,
      title: title || null,
      body,
      status: 'pending',
    },
    { onConflict: 'user_id,product_id' }
  )

  if (error) {
    console.error('Falha ao enviar avaliação:', error)

    if (error.code === '42501') {
      return { error: 'Você precisa ter acesso ativo ao preparatório para avaliar.' }
    }

    return { error: 'Não foi possível enviar sua avaliação. Tente novamente.' }
  }

  revalidatePath(`/app/curso/${courseId}`)

  if (productSlug) {
    revalidatePath(`/concursos/${productSlug}`)
  }

  return {
    success: true,
    message: 'Avaliação enviada para moderação. Ela aparece no site depois de aprovada.',
  }
}
