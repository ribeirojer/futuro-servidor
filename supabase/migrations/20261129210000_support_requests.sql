-- =============================================================================
-- Solicitações de suporte
-- =============================================================================
-- O aluno abre uma solicitação e acompanha o status. A equipe atualiza o
-- status pelo admin; a resposta ao aluno continua no e-mail da conta.
-- =============================================================================

create type public.support_request_category as enum (
  'access',
  'payment',
  'content',
  'privacy',
  'other'
);

create type public.support_request_status as enum (
  'open',
  'in_progress',
  'resolved',
  'closed'
);

create table public.support_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  category public.support_request_category not null default 'other',
  subject text not null check (char_length(subject) between 3 and 120),
  message text not null check (char_length(message) between 10 and 4000),
  status public.support_request_status not null default 'open',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  resolved_at timestamptz
);

comment on table public.support_requests is
  'Solicitações de suporte abertas pelo aluno, com status acompanhado pela equipe.';

create index support_requests_user_created_idx
  on public.support_requests (user_id, created_at desc);

create index support_requests_status_created_idx
  on public.support_requests (status, created_at desc);

create trigger support_requests_set_updated_at
  before update on public.support_requests
  for each row execute function public.set_updated_at();

alter table public.support_requests enable row level security;

create policy "support_requests_select_own"
  on public.support_requests for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());

create policy "support_requests_insert_own"
  on public.support_requests for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and status = 'open'
  );

create policy "support_requests_admin_update"
  on public.support_requests for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

grant select, insert, update on public.support_requests to authenticated;
