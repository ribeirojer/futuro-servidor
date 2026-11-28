-- =============================================================================
-- Menor privilégio e leitura pública sem depender de is_admin()
-- =============================================================================
-- O Supabase concede ALL em tabelas novas para anon/authenticated por padrão.
-- Aqui revogamos esses grants e concedemos apenas o necessário.
--
-- Também separamos as políticas de SELECT do catálogo por role:
--   - anon: apenas conteúdo ativo/publicado, sem chamar is_admin()
--   - authenticated: conteúdo ativo/publicado OU admin
-- Assim o catálogo público funciona sem expor a função is_admin() ao anon.
-- =============================================================================

revoke all on all tables in schema public from anon, authenticated;

-- Catálogo público
grant select on public.exams, public.products, public.courses, public.modules, public.lessons
  to anon, authenticated;

-- Perfil e dados do aluno
grant select on public.profiles to authenticated;
grant update (full_name, phone, cpf) on public.profiles to authenticated;

grant select on public.orders, public.order_items, public.payments, public.entitlements,
  public.lesson_progress, public.lesson_materials, public.coupons, public.webhook_events
  to authenticated;

grant insert, update on public.lesson_progress to authenticated;

-- Admin (as políticas de RLS continuam exigindo is_admin())
grant insert, update, delete on public.exams, public.products, public.courses, public.modules,
  public.lessons, public.lesson_materials, public.coupons
  to authenticated;

-- -----------------------------------------------------------------------------
-- Políticas de leitura do catálogo por role
-- -----------------------------------------------------------------------------
drop policy "exams_public_read" on public.exams;
create policy "exams_read_anon" on public.exams for select to anon
  using (is_active);
create policy "exams_read_authenticated" on public.exams for select to authenticated
  using (is_active or public.is_admin());

drop policy "products_public_read" on public.products;
create policy "products_read_anon" on public.products for select to anon
  using (is_active);
create policy "products_read_authenticated" on public.products for select to authenticated
  using (is_active or public.is_admin());

drop policy "courses_public_read" on public.courses;
create policy "courses_read_anon" on public.courses for select to anon
  using (
    exists (
      select 1
      from public.products p
      where p.id = product_id
        and p.is_active
    )
  );
create policy "courses_read_authenticated" on public.courses for select to authenticated
  using (
    public.is_admin()
    or exists (
      select 1
      from public.products p
      where p.id = product_id
        and p.is_active
    )
  );

drop policy "modules_public_read" on public.modules;
create policy "modules_read_anon" on public.modules for select to anon
  using (
    exists (
      select 1
      from public.courses c
      join public.products p on p.id = c.product_id
      where c.id = course_id
        and p.is_active
    )
  );
create policy "modules_read_authenticated" on public.modules for select to authenticated
  using (
    public.is_admin()
    or exists (
      select 1
      from public.courses c
      join public.products p on p.id = c.product_id
      where c.id = course_id
        and p.is_active
    )
  );

drop policy "lessons_public_read" on public.lessons;
create policy "lessons_read_anon" on public.lessons for select to anon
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
create policy "lessons_read_authenticated" on public.lessons for select to authenticated
  using (
    public.is_admin()
    or (
      published_at is not null
      and exists (
        select 1
        from public.modules m
        join public.courses c on c.id = m.course_id
        join public.products p on p.id = c.product_id
        where m.id = module_id
          and p.is_active
      )
    )
  );
