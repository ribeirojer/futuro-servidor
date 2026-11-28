-- =============================================================================
-- Otimização das políticas de admin
-- =============================================================================
-- Antes: uma política "for all" de admin + uma política de leitura pública
-- geravam duas políticas permissivas para SELECT em cada tabela.
-- Agora: o SELECT é único (leitura pública OU admin) e o admin tem políticas
-- separadas para INSERT, UPDATE e DELETE.
-- =============================================================================

-- exams
alter policy "exams_public_read" on public.exams
  using (is_active or public.is_admin());
drop policy "exams_admin_all" on public.exams;
create policy "exams_admin_insert" on public.exams for insert to authenticated
  with check (public.is_admin());
create policy "exams_admin_update" on public.exams for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "exams_admin_delete" on public.exams for delete to authenticated
  using (public.is_admin());

-- products
alter policy "products_public_read" on public.products
  using (is_active or public.is_admin());
drop policy "products_admin_all" on public.products;
create policy "products_admin_insert" on public.products for insert to authenticated
  with check (public.is_admin());
create policy "products_admin_update" on public.products for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "products_admin_delete" on public.products for delete to authenticated
  using (public.is_admin());

-- courses
alter policy "courses_public_read" on public.courses
  using (
    public.is_admin()
    or exists (
      select 1
      from public.products p
      where p.id = product_id
        and p.is_active
    )
  );
drop policy "courses_admin_all" on public.courses;
create policy "courses_admin_insert" on public.courses for insert to authenticated
  with check (public.is_admin());
create policy "courses_admin_update" on public.courses for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "courses_admin_delete" on public.courses for delete to authenticated
  using (public.is_admin());

-- modules
alter policy "modules_public_read" on public.modules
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
drop policy "modules_admin_all" on public.modules;
create policy "modules_admin_insert" on public.modules for insert to authenticated
  with check (public.is_admin());
create policy "modules_admin_update" on public.modules for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "modules_admin_delete" on public.modules for delete to authenticated
  using (public.is_admin());

-- lessons
alter policy "lessons_public_read" on public.lessons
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
drop policy "lessons_admin_all" on public.lessons;
create policy "lessons_admin_insert" on public.lessons for insert to authenticated
  with check (public.is_admin());
create policy "lessons_admin_update" on public.lessons for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "lessons_admin_delete" on public.lessons for delete to authenticated
  using (public.is_admin());

-- lesson_materials
alter policy "lesson_materials_entitled_read" on public.lesson_materials
  using (public.has_entitlement_for_lesson(lesson_id) or public.is_admin());
drop policy "lesson_materials_admin_all" on public.lesson_materials;
create policy "lesson_materials_admin_insert" on public.lesson_materials for insert to authenticated
  with check (public.is_admin());
create policy "lesson_materials_admin_update" on public.lesson_materials for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "lesson_materials_admin_delete" on public.lesson_materials for delete to authenticated
  using (public.is_admin());
