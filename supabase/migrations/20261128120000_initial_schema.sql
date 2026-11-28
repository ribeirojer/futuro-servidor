-- =============================================================================
-- Trilha — schema inicial do MVP
-- =============================================================================
-- Este arquivo deve ser aplicado em um projeto Supabase dedicado à Trilha.
-- Ele assume que os schemas auth e storage já existem (padrão Supabase).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Enums
-- -----------------------------------------------------------------------------
create type public.user_role as enum ('student', 'admin');
create type public.exam_status as enum ('edital_aberto', 'autorizado', 'previsto');
create type public.order_status as enum (
  'pending',
  'paid',
  'failed',
  'expired',
  'refunded',
  'chargeback',
  'cancelled'
);
create type public.payment_method as enum ('pix', 'credit_card', 'boleto');
create type public.material_kind as enum ('pdf', 'link', 'other');

-- -----------------------------------------------------------------------------
-- Perfis
-- -----------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  phone text,
  cpf text,
  role public.user_role not null default 'student',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is 'Perfil público do usuário, criado automaticamente no signup.';

-- -----------------------------------------------------------------------------
-- Catálogo
-- -----------------------------------------------------------------------------
create table public.exams (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  board text not null default '',
  role_title text not null default '',
  salary_cents integer check (salary_cents is null or salary_cents >= 0),
  status public.exam_status not null default 'previsto',
  category text not null default '',
  description text not null default '',
  cover_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.exams(id) on delete restrict,
  slug text not null unique,
  title text not null,
  subtitle text not null default '',
  price_cents integer not null check (price_cents >= 0),
  compare_at_cents integer check (compare_at_cents is null or compare_at_cents >= 0),
  installments integer not null default 12 check (installments > 0),
  access_days integer default 365 check (access_days is null or access_days > 0),
  includes jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  slug text not null,
  title text not null,
  description text not null default '',
  order_index integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (product_id, slug)
);

create table public.modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  order_index integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules(id) on delete cascade,
  slug text not null,
  title text not null,
  description text not null default '',
  duration_seconds integer not null default 0 check (duration_seconds >= 0),
  stream_uid text,
  thumbnail_url text,
  is_free boolean not null default false,
  order_index integer not null default 0,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (module_id, slug)
);

create table public.lesson_materials (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  title text not null,
  storage_path text not null,
  kind public.material_kind not null default 'pdf',
  size_bytes bigint check (size_bytes is null or size_bytes >= 0),
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- Cupons, pedidos e acesso
-- -----------------------------------------------------------------------------
create table public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code = upper(code)),
  type text not null default 'percent' check (type = 'percent'),
  value integer not null check (value between 1 and 100),
  valid_from timestamptz not null default now(),
  valid_until timestamptz,
  max_redemptions integer check (max_redemptions is null or max_redemptions > 0),
  redemptions integer not null default 0 check (redemptions >= 0),
  min_total_cents integer not null default 0 check (min_total_cents >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete restrict,
  status public.order_status not null default 'pending',
  subtotal_cents integer not null check (subtotal_cents >= 0),
  discount_cents integer not null default 0 check (discount_cents >= 0),
  total_cents integer not null check (total_cents >= 0),
  coupon_id uuid references public.coupons(id) on delete set null,
  provider text not null default 'mercadopago',
  provider_order_id text,
  pix_qr_code text,
  pix_copy_paste text,
  expires_at timestamptz,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (discount_cents <= subtotal_cents),
  check (total_cents = subtotal_cents - discount_cents)
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete restrict,
  title_snapshot text not null,
  price_cents integer not null check (price_cents >= 0),
  created_at timestamptz not null default now()
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  provider_payment_id text,
  method public.payment_method not null,
  amount_cents integer not null check (amount_cents >= 0),
  status text not null,
  status_detail text,
  raw jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.entitlements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete restrict,
  order_id uuid not null references public.orders(id) on delete restrict,
  granted_at timestamptz not null default now(),
  expires_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, product_id)
);

create table public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null default 'mercadopago',
  provider_event_id text not null,
  type text not null,
  payload jsonb not null default '{}'::jsonb,
  received_at timestamptz not null default now(),
  processed_at timestamptz,
  error text,
  unique (provider, provider_event_id)
);

create table public.lesson_progress (
  user_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  position_seconds integer not null default 0 check (position_seconds >= 0),
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

-- -----------------------------------------------------------------------------
-- Índices
-- -----------------------------------------------------------------------------
create index exams_status_idx on public.exams (status) where is_active;
create index products_exam_id_idx on public.products (exam_id);
create index products_active_idx on public.products (is_active) where is_active;
create index courses_product_id_idx on public.courses (product_id);
create index modules_course_id_idx on public.modules (course_id);
create index lessons_module_id_idx on public.lessons (module_id);
create index lessons_stream_uid_idx on public.lessons (stream_uid) where stream_uid is not null;
create index lessons_published_idx on public.lessons (published_at) where published_at is not null;
create index lesson_materials_lesson_id_idx on public.lesson_materials (lesson_id);
create index orders_user_created_idx on public.orders (user_id, created_at desc);
create index orders_status_idx on public.orders (status);
create unique index orders_provider_order_id_key
  on public.orders (provider_order_id)
  where provider_order_id is not null;
create index order_items_order_id_idx on public.order_items (order_id);
create index payments_order_id_idx on public.payments (order_id);
create unique index payments_provider_payment_id_key
  on public.payments (provider_payment_id)
  where provider_payment_id is not null;
create index entitlements_user_id_idx on public.entitlements (user_id);
create index entitlements_product_id_idx on public.entitlements (product_id);
create index webhook_events_received_at_idx on public.webhook_events (received_at desc);
create index lesson_progress_lesson_id_idx on public.lesson_progress (lesson_id);

-- -----------------------------------------------------------------------------
-- Funções auxiliares
-- -----------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
  );
$$;

create or replace function public.has_entitlement_for_product(target_product_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.entitlements e
    where e.user_id = (select auth.uid())
      and e.product_id = target_product_id
      and e.revoked_at is null
      and (e.expires_at is null or e.expires_at > now())
  );
$$;

create or replace function public.has_entitlement_for_lesson(target_lesson_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.lessons l
    join public.modules m on m.id = l.module_id
    join public.courses c on c.id = m.course_id
    where l.id = target_lesson_id
      and l.published_at is not null
      and public.has_entitlement_for_product(c.product_id)
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''),
    coalesce(new.email, '')
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if new.role is distinct from old.role
    and current_user not in ('postgres', 'service_role')
    and not public.is_admin()
  then
    raise exception 'Apenas administradores podem alterar o papel do usuário.';
  end if;

  return new;
end;
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- Triggers
-- -----------------------------------------------------------------------------
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create trigger profiles_protect_role
  before update on public.profiles
  for each row execute function public.protect_profile_role();

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger exams_set_updated_at
  before update on public.exams
  for each row execute function public.set_updated_at();

create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

create trigger courses_set_updated_at
  before update on public.courses
  for each row execute function public.set_updated_at();

create trigger modules_set_updated_at
  before update on public.modules
  for each row execute function public.set_updated_at();

create trigger lessons_set_updated_at
  before update on public.lessons
  for each row execute function public.set_updated_at();

create trigger coupons_set_updated_at
  before update on public.coupons
  for each row execute function public.set_updated_at();

create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

create trigger payments_set_updated_at
  before update on public.payments
  for each row execute function public.set_updated_at();

create trigger entitlements_set_updated_at
  before update on public.entitlements
  for each row execute function public.set_updated_at();

create trigger lesson_progress_set_updated_at
  before update on public.lesson_progress
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Row Level Security
-- -----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.exams enable row level security;
alter table public.products enable row level security;
alter table public.courses enable row level security;
alter table public.modules enable row level security;
alter table public.lessons enable row level security;
alter table public.lesson_materials enable row level security;
alter table public.coupons enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.entitlements enable row level security;
alter table public.webhook_events enable row level security;
alter table public.lesson_progress enable row level security;

-- Perfis
create policy "profiles_select_own"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or public.is_admin());

create policy "profiles_update_own"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()) or public.is_admin())
  with check (id = (select auth.uid()) or public.is_admin());

-- Catálogo público
create policy "exams_public_read"
  on public.exams for select to anon, authenticated
  using (is_active);

create policy "exams_admin_all"
  on public.exams for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "products_public_read"
  on public.products for select to anon, authenticated
  using (is_active);

create policy "products_admin_all"
  on public.products for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "courses_public_read"
  on public.courses for select to anon, authenticated
  using (
    exists (
      select 1
      from public.products p
      where p.id = product_id
        and p.is_active
    )
  );

create policy "courses_admin_all"
  on public.courses for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "modules_public_read"
  on public.modules for select to anon, authenticated
  using (
    exists (
      select 1
      from public.courses c
      join public.products p on p.id = c.product_id
      where c.id = course_id
        and p.is_active
    )
  );

create policy "modules_admin_all"
  on public.modules for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "lessons_public_read"
  on public.lessons for select to anon, authenticated
  using (
    published_at is not null
    and exists (
      select 1
      from public.modules m
      join public.courses c on c.id = m.course_id
      join public.products p on p.id = c.product_id
      where m.id = module_id
        and p.is_active
    )
  );

create policy "lessons_admin_all"
  on public.lessons for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "lesson_materials_entitled_read"
  on public.lesson_materials for select to authenticated
  using (public.has_entitlement_for_lesson(lesson_id) or public.is_admin());

create policy "lesson_materials_admin_all"
  on public.lesson_materials for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Cupons: apenas admin
create policy "coupons_admin_all"
  on public.coupons for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Pedidos e pagamentos: leitura do próprio usuário
create policy "orders_select_own"
  on public.orders for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());

create policy "order_items_select_own"
  on public.order_items for select to authenticated
  using (
    exists (
      select 1
      from public.orders o
      where o.id = order_id
        and (o.user_id = (select auth.uid()) or public.is_admin())
    )
  );

create policy "payments_select_own"
  on public.payments for select to authenticated
  using (
    exists (
      select 1
      from public.orders o
      where o.id = order_id
        and (o.user_id = (select auth.uid()) or public.is_admin())
    )
  );

create policy "entitlements_select_own"
  on public.entitlements for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());

-- Progresso: o aluno lê e escreve apenas o próprio progresso, com acesso vigente
create policy "lesson_progress_select_own"
  on public.lesson_progress for select to authenticated
  using (user_id = (select auth.uid()));

create policy "lesson_progress_insert_own"
  on public.lesson_progress for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and public.has_entitlement_for_lesson(lesson_id)
  );

create policy "lesson_progress_update_own"
  on public.lesson_progress for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and public.has_entitlement_for_lesson(lesson_id)
  );

-- webhook_events: sem policies; somente service_role acessa.

-- -----------------------------------------------------------------------------
-- Grants explícitos (novos projetos não expõem tabelas automaticamente)
-- -----------------------------------------------------------------------------
grant usage on schema public to anon, authenticated, service_role;

grant select on public.exams, public.products, public.courses, public.modules, public.lessons
  to anon, authenticated;

grant select on public.profiles to authenticated;
grant update (full_name, phone, cpf) on public.profiles to authenticated;

grant select on public.orders, public.order_items, public.payments, public.entitlements,
  public.lesson_progress, public.lesson_materials, public.coupons
  to authenticated;

grant insert, update on public.lesson_progress to authenticated;

grant insert, update, delete on public.exams, public.products, public.courses, public.modules,
  public.lessons, public.lesson_materials, public.coupons
  to authenticated;

grant execute on function public.is_admin() to authenticated;
grant execute on function public.has_entitlement_for_product(uuid) to authenticated;
grant execute on function public.has_entitlement_for_lesson(uuid) to authenticated;

-- -----------------------------------------------------------------------------
-- Storage
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values
  ('materials', 'materials', false),
  ('thumbnails', 'thumbnails', true)
on conflict (id) do nothing;

create policy "trilha_thumbnails_public_read"
  on storage.objects for select to public
  using (bucket_id = 'thumbnails');

create policy "trilha_thumbnails_admin_all"
  on storage.objects for all to authenticated
  using (bucket_id = 'thumbnails' and public.is_admin())
  with check (bucket_id = 'thumbnails' and public.is_admin());

create policy "trilha_materials_admin_all"
  on storage.objects for all to authenticated
  using (bucket_id = 'materials' and public.is_admin())
  with check (bucket_id = 'materials' and public.is_admin());
