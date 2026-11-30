-- =============================================================================
-- Auditoria administrativa
-- =============================================================================
-- Registra alterações feitas por administradores nas tabelas operacionais e
-- mudanças de papel em profiles. A leitura é restrita a admins.
-- =============================================================================

create table public.admin_audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null check (action in ('insert', 'update', 'delete', 'role_changed')),
  entity_type text not null,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

comment on table public.admin_audit_log is
  'Trilha de alterações administrativas em conteúdo, catálogo, cupons, moderação, suporte e papéis.';

create index admin_audit_log_created_idx
  on public.admin_audit_log (created_at desc);

create index admin_audit_log_actor_idx
  on public.admin_audit_log (actor_id, created_at desc);

create index admin_audit_log_entity_idx
  on public.admin_audit_log (entity_type, created_at desc);

alter table public.admin_audit_log enable row level security;

create policy "admin_audit_log_admin_read"
  on public.admin_audit_log for select to authenticated
  using (public.is_admin());

grant select on public.admin_audit_log to authenticated;

create or replace function public.log_admin_audit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  payload jsonb;
  target_id text;
begin
  if not public.is_admin() then
    return coalesce(new, old);
  end if;

  if tg_op = 'DELETE' then
    target_id := old.id::text;
    payload := jsonb_build_object('old', to_jsonb(old));
  elsif tg_op = 'UPDATE' then
    target_id := new.id::text;
    payload := jsonb_build_object('old', to_jsonb(old), 'new', to_jsonb(new));
  else
    target_id := new.id::text;
    payload := jsonb_build_object('new', to_jsonb(new));
  end if;

  insert into public.admin_audit_log
    (actor_id, action, entity_type, entity_id, metadata)
  values
    ((select auth.uid()), lower(tg_op), tg_table_name, target_id, payload);

  return coalesce(new, old);
end;
$$;

create or replace function public.log_admin_role_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    return new;
  end if;

  if old.role is distinct from new.role then
    insert into public.admin_audit_log
      (actor_id, action, entity_type, entity_id, metadata)
    values (
      (select auth.uid()),
      'role_changed',
      'profiles',
      new.id::text,
      jsonb_build_object(
        'old_role', old.role,
        'new_role', new.role,
        'full_name', new.full_name,
        'email', new.email
      )
    );
  end if;

  return new;
end;
$$;

create trigger products_admin_audit
  after insert or update or delete on public.products
  for each row execute function public.log_admin_audit();

create trigger exams_admin_audit
  after insert or update or delete on public.exams
  for each row execute function public.log_admin_audit();

create trigger courses_admin_audit
  after insert or update or delete on public.courses
  for each row execute function public.log_admin_audit();

create trigger modules_admin_audit
  after insert or update or delete on public.modules
  for each row execute function public.log_admin_audit();

create trigger lessons_admin_audit
  after insert or update or delete on public.lessons
  for each row execute function public.log_admin_audit();

create trigger lesson_materials_admin_audit
  after insert or update or delete on public.lesson_materials
  for each row execute function public.log_admin_audit();

create trigger coupons_admin_audit
  after insert or update or delete on public.coupons
  for each row execute function public.log_admin_audit();

create trigger product_reviews_admin_audit
  after insert or update or delete on public.product_reviews
  for each row execute function public.log_admin_audit();

create trigger support_requests_admin_audit
  after insert or update or delete on public.support_requests
  for each row execute function public.log_admin_audit();

create trigger profiles_admin_role_audit
  after update of role on public.profiles
  for each row execute function public.log_admin_role_change();
