-- =============================================================================
-- Newsletter: avisos de edital e checklist
-- =============================================================================
-- A inscrição nasce como "pending" e só vira "confirmed" depois do clique no
-- e-mail de confirmação (double opt-in). O descadastro é feito por token e não
-- exige login. A tabela não tem políticas públicas: apenas o service role lê e
-- escreve, via server actions/route handlers.
-- =============================================================================

create type public.newsletter_status as enum ('pending', 'confirmed', 'unsubscribed');

create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  status public.newsletter_status not null default 'pending',
  source text not null default 'home' check (char_length(source) between 1 and 40),
  consent_at timestamptz not null default now(),
  confirmed_at timestamptz,
  unsubscribed_at timestamptz,
  confirmation_token uuid not null default gen_random_uuid(),
  unsubscribe_token uuid not null default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint newsletter_subscribers_email_lowercase check (email = lower(email)),
  constraint newsletter_subscribers_email_format check (position('@' in email) > 1),
  constraint newsletter_subscribers_email_key unique (email),
  constraint newsletter_subscribers_confirmation_token_key unique (confirmation_token),
  constraint newsletter_subscribers_unsubscribe_token_key unique (unsubscribe_token)
);

comment on table public.newsletter_subscribers is
  'Inscrições na newsletter de avisos de edital e checklist. Double opt-in; acesso apenas via service role.';

create index newsletter_subscribers_status_created_idx
  on public.newsletter_subscribers (status, created_at desc);

create trigger newsletter_subscribers_set_updated_at
  before update on public.newsletter_subscribers
  for each row execute function public.set_updated_at();

alter table public.newsletter_subscribers enable row level security;

-- Sem policies: anon/authenticated não acessam a lista.
revoke all on public.newsletter_subscribers from anon, authenticated;
grant all privileges on public.newsletter_subscribers to service_role;
