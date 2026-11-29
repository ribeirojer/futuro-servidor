-- =============================================================================
-- Avaliações de produtos
-- =============================================================================
-- Aluno com entitlement pode enviar uma avaliação por produto. A avaliação
-- nasce pendente e só aparece publicamente depois da moderação no admin.
-- =============================================================================

create table public.product_reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  title text check (title is null or char_length(title) <= 120),
  body text not null check (char_length(body) between 20 and 2000),
  author_name text not null default 'Aluno',
  status text not null default 'pending' check (status in ('pending', 'published', 'rejected')),
  published_at timestamptz,
  moderated_at timestamptz,
  moderated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, product_id)
);

comment on table public.product_reviews is
  'Avaliações reais de alunos com entitlement, moderadas antes da publicação.';

create index product_reviews_published_idx
  on public.product_reviews (product_id, published_at desc)
  where status = 'published';

create index product_reviews_status_idx
  on public.product_reviews (status, created_at desc);

create or replace function public.prepare_product_review()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  profile_name text;
begin
  if tg_op = 'INSERT' then
    if not public.is_admin() then
      new.user_id := (select auth.uid());
      new.status := 'pending';
      new.published_at := null;
      new.moderated_at := null;
      new.moderated_by := null;

      select coalesce(nullif(full_name, ''), split_part(email, '@', 1), 'Aluno')
        into profile_name
        from public.profiles
        where id = new.user_id;

      new.author_name := coalesce(profile_name, 'Aluno');
    end if;
  elsif not public.is_admin() then
    new.user_id := old.user_id;
    new.product_id := old.product_id;
    new.author_name := old.author_name;
    new.status := 'pending';
    new.published_at := null;
    new.moderated_at := null;
    new.moderated_by := null;
  else
    if new.status = 'published' then
      new.published_at := coalesce(new.published_at, now());
      new.moderated_at := coalesce(new.moderated_at, now());
      new.moderated_by := coalesce(new.moderated_by, (select auth.uid()));
    elsif new.status = 'rejected' then
      new.published_at := null;
      new.moderated_at := coalesce(new.moderated_at, now());
      new.moderated_by := coalesce(new.moderated_by, (select auth.uid()));
    else
      new.published_at := null;
    end if;
  end if;

  new.updated_at := now();
  return new;
end;
$$;

create trigger product_reviews_prepare
  before insert or update on public.product_reviews
  for each row execute function public.prepare_product_review();

alter table public.product_reviews enable row level security;

-- Leitura pública: apenas avaliações publicadas.
create policy "product_reviews_public_read"
  on public.product_reviews for select to anon, authenticated
  using (status = 'published');

-- Aluno lê a própria avaliação; admin lê todas.
create policy "product_reviews_own_read"
  on public.product_reviews for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());

-- Aluno com entitlement envia a própria avaliação, sempre pendente.
create policy "product_reviews_own_insert"
  on public.product_reviews for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and status = 'pending'
    and public.has_entitlement_for_product(product_id)
  );

-- Aluno pode editar a própria avaliação; o trigger devolve para pendente.
create policy "product_reviews_own_update"
  on public.product_reviews for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- Admin pode moderar qualquer avaliação.
create policy "product_reviews_admin_all"
  on public.product_reviews for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

grant select on public.product_reviews to anon, authenticated;
grant insert, update on public.product_reviews to authenticated;
grant all privileges on public.product_reviews to service_role;
