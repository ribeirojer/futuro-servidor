-- =============================================================================
-- Leitura de notificações
-- =============================================================================
-- O feed é derivado dos dados da conta (pedidos, acesso, edital, suporte e
-- avaliações). Esta tabela guarda apenas quais chaves o aluno já leu.
-- =============================================================================

create table public.notification_reads (
  user_id uuid not null references public.profiles(id) on delete cascade,
  notification_key text not null check (char_length(notification_key) between 1 and 200),
  read_at timestamptz not null default now(),
  primary key (user_id, notification_key)
);

comment on table public.notification_reads is
  'Chaves de notificações já lidas pelo aluno; o feed é calculado a partir dos dados da conta.';

create index notification_reads_user_idx
  on public.notification_reads (user_id, read_at desc);

alter table public.notification_reads enable row level security;

create policy "notification_reads_select_own"
  on public.notification_reads for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());

create policy "notification_reads_insert_own"
  on public.notification_reads for insert to authenticated
  with check (user_id = (select auth.uid()));

grant select, insert on public.notification_reads to authenticated;
