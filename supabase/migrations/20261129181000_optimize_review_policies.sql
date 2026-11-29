-- =============================================================================
-- Otimiza as policies de avaliações
-- =============================================================================
-- O admin não precisa de uma policy "for all" concorrente: leitura e update
-- administrativos ficam dentro das policies autenticadas. Isso evita múltiplas
-- policies permissivas para a mesma ação.
-- =============================================================================

drop policy if exists "product_reviews_admin_all" on public.product_reviews;
drop policy if exists "product_reviews_public_read" on public.product_reviews;
drop policy if exists "product_reviews_own_read" on public.product_reviews;
drop policy if exists "product_reviews_own_update" on public.product_reviews;

create policy "product_reviews_public_read"
  on public.product_reviews for select to anon
  using (status = 'published');

create policy "product_reviews_authenticated_read"
  on public.product_reviews for select to authenticated
  using (
    status = 'published'
    or user_id = (select auth.uid())
    or public.is_admin()
  );

create policy "product_reviews_own_update"
  on public.product_reviews for update to authenticated
  using (user_id = (select auth.uid()) or public.is_admin())
  with check (user_id = (select auth.uid()) or public.is_admin());
