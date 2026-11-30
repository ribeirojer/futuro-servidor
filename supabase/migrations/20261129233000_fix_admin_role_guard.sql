-- =============================================================================
-- Ajuste na proteção de último administrador
-- =============================================================================
-- A checagem só se aplica quando o alvo realmente é admin. Rebaixar uma conta
-- que já é aluna continua sendo uma operação sem efeito, não um bloqueio.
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
  admin_count integer;
begin
  perform pg_advisory_xact_lock(hashtext('public.admin_set_user_role'));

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

  if new_role = 'student'
    and exists (
      select 1 from public.profiles
      where id = target_user_id and role = 'admin'
    )
  then
    select count(*) into admin_count
    from public.profiles
    where role = 'admin';

    if admin_count <= 1 then
      raise exception 'O painel precisa de ao menos um administrador.'
        using errcode = '22023';
    end if;
  end if;

  update public.profiles
  set role = new_role
  where id = target_user_id
    and role is distinct from new_role;
end;
$$;

revoke all on function public.admin_set_user_role(uuid, public.user_role) from public, anon;
grant execute on function public.admin_set_user_role(uuid, public.user_role) to authenticated;
