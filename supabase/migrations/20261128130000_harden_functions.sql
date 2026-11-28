-- =============================================================================
-- Endurecimento pós-migração inicial
-- =============================================================================
-- 1. Remove execução pública das funções SECURITY DEFINER que não são RPCs.
-- 2. Fixa o search_path da função de updated_at.
-- 3. Permite que administradores leiam webhook_events para depuração.
-- =============================================================================

revoke all on function public.handle_new_user() from public, anon, authenticated;
grant execute on function public.handle_new_user() to service_role;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated, service_role;

revoke all on function public.has_entitlement_for_product(uuid) from public, anon;
grant execute on function public.has_entitlement_for_product(uuid) to authenticated, service_role;

revoke all on function public.has_entitlement_for_lesson(uuid) from public, anon;
grant execute on function public.has_entitlement_for_lesson(uuid) to authenticated, service_role;

alter function public.set_updated_at() set search_path = public;

grant select on public.webhook_events to authenticated;

create policy "webhook_events_admin_read"
  on public.webhook_events for select to authenticated
  using (public.is_admin());
