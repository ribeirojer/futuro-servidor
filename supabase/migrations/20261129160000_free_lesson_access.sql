-- =============================================================================
-- Aulas gratuitas contam como acesso válido para progresso e materiais
-- =============================================================================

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
      and (
        l.is_free
        or public.has_entitlement_for_product(c.product_id)
      )
  );
$$;
