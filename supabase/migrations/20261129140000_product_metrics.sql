-- =============================================================================
-- Métricas de vitrine dos produtos
-- =============================================================================

alter table public.products
  add column if not exists video_hours integer not null default 0
    check (video_hours >= 0),
  add column if not exists pdf_count integer not null default 0
    check (pdf_count >= 0),
  add column if not exists mock_count integer not null default 0
    check (mock_count >= 0),
  add column if not exists display_order integer not null default 0;
