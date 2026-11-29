-- =============================================================================
-- Consumo e liberação de cupons (chamadas apenas pelo service_role)
-- =============================================================================

create or replace function public.redeem_coupon(target_coupon_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.coupons
  set redemptions = redemptions + 1
  where id = target_coupon_id
    and is_active
    and valid_from <= now()
    and (valid_until is null or valid_until > now())
    and (max_redemptions is null or redemptions < max_redemptions);

  return found;
end;
$$;

create or replace function public.release_coupon(target_coupon_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.coupons
  set redemptions = greatest(redemptions - 1, 0)
  where id = target_coupon_id;
end;
$$;

revoke all on function public.redeem_coupon(uuid) from public, anon, authenticated;
revoke all on function public.release_coupon(uuid) from public, anon, authenticated;
grant execute on function public.redeem_coupon(uuid) to service_role;
grant execute on function public.release_coupon(uuid) to service_role;
