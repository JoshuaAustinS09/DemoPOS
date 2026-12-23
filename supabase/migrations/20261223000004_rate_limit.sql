-- Siteworthy Restaurant POS — DB-backed Rate Limit (serverless-safe)
-- Tidak dapat diakses langsung oleh anon / authenticated.

create table if not exists public.rate_limits (
  key text primary key check (char_length(key) between 1 and 200),
  window_start timestamptz not null default now(),
  count integer not null default 1 check (count >= 0)
);

alter table public.rate_limits enable row level security;

-- Tidak ada policy SELECT/INSERT/UPDATE/DELETE untuk anon/authenticated.
revoke all on table public.rate_limits from public, anon, authenticated;
grant all on table public.rate_limits to service_role;

create or replace function public.check_rate_limit(
  p_key text,
  p_max_requests integer,
  p_window_seconds integer
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_now timestamptz := now();
  v_window_start timestamptz;
  v_count integer;
begin
  if p_key is null or char_length(trim(p_key)) < 1 or char_length(trim(p_key)) > 200 then
    return false;
  end if;

  if p_max_requests is null or p_max_requests < 1 or p_window_seconds is null or p_window_seconds < 1 then
    return false;
  end if;

  insert into public.rate_limits (key, window_start, count)
  values (trim(p_key), v_now, 1)
  on conflict (key) do update set
    count = case
      when extract(epoch from (v_now - public.rate_limits.window_start)) >= p_window_seconds then 1
      else public.rate_limits.count + 1
    end,
    window_start = case
      when extract(epoch from (v_now - public.rate_limits.window_start)) >= p_window_seconds then v_now
      else public.rate_limits.window_start
    end
  returning window_start, count into v_window_start, v_count;

  return v_count <= p_max_requests;
end;
$$;

revoke execute on function public.check_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.check_rate_limit(text, integer, integer) to service_role;
