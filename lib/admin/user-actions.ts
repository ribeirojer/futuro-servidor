'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { requireAdmin } from '@/lib/auth/admin'

export async function setUserRoleAction(formData: FormData) {
  const { supabase, user } = await requireAdmin('/admin/usuarios')
  const targetId = String(formData.get('userId') ?? '').trim()
  const role = String(formData.get('role') ?? '').trim()

  if (!z.string().uuid().safeParse(targetId).success) {
    redirect('/admin/usuarios?erro=Usu%C3%A1rio%20inv%C3%A1lido.')
  }

  if (role !== 'admin' && role !== 'student') {
    redirect('/admin/usuarios?erro=Papel%20inv%C3%A1lido.')
  }

  if (targetId === user.id) {
    redirect('/admin/usuarios?erro=Voc%C3%AA%20n%C3%A3o%20pode%20alterar%20o%20pr%C3%B3prio%20papel.')
  }

  const { data: target, error: readError } = await supabase
    .from('profiles')
    .select('full_name, email, role')
    .eq('id', targetId)
    .maybeSingle()

  if (readError || !target) {
    redirect('/admin/usuarios?erro=Usu%C3%A1rio%20n%C3%A3o%20encontrado.')
  }

  const { error } = await supabase.rpc('admin_set_user_role', {
    target_user_id: targetId,
    new_role: role,
  })

  if (error) {
    console.error('Falha ao alterar papel do usuário:', error)
    redirect('/admin/usuarios?erro=N%C3%A3o%20foi%20poss%C3%ADvel%20alterar%20o%20papel.')
  }

  revalidatePath('/admin/usuarios')
  revalidatePath('/admin/auditoria')
  redirect(
    `/admin/usuarios?salvo=${encodeURIComponent(
      `${target.full_name?.trim() || target.email} agora é ${
        role === 'admin' ? 'administrador' : 'aluno'
      }.`
    )}`
  )
}
