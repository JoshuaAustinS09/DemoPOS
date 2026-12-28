-- Siteworthy Restaurant POS — Supabase Cron Schedule for reset_demo()
-- Jadwal: 00:00, 06:00, 12:00, 18:00 WIB -> UTC: 0 5,11,17,23 * * *
-- Pastikan extension pg_cron sudah diaktifkan di Dashboard Supabase (Database -> Extensions -> pg_cron).

do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    -- Hapus jadwal lama jika sudah ada agar idempotent
    if exists (select 1 from cron.job where jobname = 'siteworthy-pos-demo-reset') then
      perform cron.unschedule('siteworthy-pos-demo-reset');
    end if;

    perform cron.schedule(
      'siteworthy-pos-demo-reset',
      '0 5,11,17,23 * * *',
      'select public.reset_demo();'
    );
  else
    raise notice 'Extension pg_cron belum aktif. Aktifkan di Dashboard Supabase -> Database -> Extensions -> pg_cron, lalu jalankan ulang file ini.';
  end if;
end;
$$;
