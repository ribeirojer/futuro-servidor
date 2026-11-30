-- =============================================================================
-- Troca de papel administrativa
-- =============================================================================
-- O acesso direto à coluna profiles.role não é concedido ao cliente. A troca
-- acontece por esta função, que exige admin, impede autodemissão e registra a
-- mudança pela trigger de auditoria.
-- =============================================================================

create or replace function public.admin_set_user_role(
  target_user_id uuid,
  new_role public.user_role
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  caller_id uuid := (select auth.uid());
begin
  if not public.is_admin() then
    raise exception 'Apenas administradores podem alterar papéis.'
      using errcode = '42501';
  end if;

  if caller_id is null then
    raise exception 'Sessão inválida.'
      using errcode = '42501';
  end if;

  if target_user_id = caller_id then
    raise exception 'Você não pode alterar o próprio papel.'
      using errcode = '22023';
  end if;

  if not exists (select 1 from public.profiles where id = target_user_id) then
    raise exception 'Usuário não encontrado.'
      using errcode = 'P0002';
  end if;

  update public.profiles
  set role = new_role
  where id = target_user_id
    and role is distinct from new_role;
end;
$$;

revoke all on function public.admin_set_user_role(uuid, public.user_role) from public, anon;
grant execute on function public.admin_set_user_role(uuid, public.user_role) to authenticated;

comment on function public.admin_set_user_role(uuid, public.user_role) is
  'Troca o papel de um usuário; exige admin e bloqueia autodemissão.';
