-- Siteworthy Restaurant POS — Explicit SELECT grants for demo tables
-- Mengatasi error [42501] permission denied for table ...
-- RLS tetap aktif dan hanya mengizinkan SELECT untuk anon/authenticated.

grant usage on schema public to anon, authenticated;

grant select on table
  public.restaurants,
  public.categories,
  public.products,
  public.restaurant_tables,
  public.orders,
  public.order_items,
  public.payments,
  public.kitchen_tickets,
  public.activity_logs,
  public.demo_state
to anon, authenticated;

-- Pastikan rate_limits tetap tidak bisa diakses publik
revoke all on table public.rate_limits from public, anon, authenticated;
