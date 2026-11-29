-- =============================================================================
-- Garante os privilégios do service_role nas tabelas da aplicação
-- =============================================================================
-- O service_role tem BYPASSRLS, mas em projetos novos o Supabase pode não
-- conceder todos os privilégios de tabela automaticamente. Sem isso, operações
-- server-side (webhooks, pedidos, entitlements) recebem 403.
-- =============================================================================

grant usage on schema public to service_role;

grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

alter default privileges in schema public
  grant all privileges on tables to service_role;

alter default privileges in schema public
  grant all privileges on sequences to service_role;

alter default privileges in schema public
  grant execute on functions to service_role;
