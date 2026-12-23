-- Siteworthy Restaurant POS — Order & Kitchen Status RPCs
-- Advisory lock ID bersama seluruh RPC tulis & reset_demo: 847291001

-- 1. update_kitchen_status (new -> preparing -> ready)
create or replace function public.update_kitchen_status(
  p_ticket_id uuid,
  p_new_status text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_lock_key constant bigint := 847291001;
  v_is_resetting boolean;
  v_ticket public.kitchen_tickets%rowtype;
  v_order public.orders%rowtype;
  v_now timestamptz := now();
begin
  perform pg_advisory_xact_lock_shared(v_lock_key);

  select is_resetting into v_is_resetting
  from public.demo_state
  order by last_reset_at desc
  limit 1;

  if coalesce(v_is_resetting, false) then
    raise exception 'DEMO_RESETTING: Data demo sedang diperbarui, silakan coba sesaat lagi.';
  end if;

  if p_ticket_id is null then
    raise exception 'INVALID_TICKET_ID: ID tiket dapur wajib diisi.';
  end if;

  if p_new_status not in ('preparing', 'ready') then
    raise exception 'INVALID_STATUS: Status dapur yang valid hanya preparing atau ready.';
  end if;

  select * into v_ticket
  from public.kitchen_tickets
  where id = p_ticket_id
  for update;

  if not found then
    raise exception 'TICKET_NOT_FOUND: Tiket dapur tidak ditemukan.';
  end if;

  select * into v_order
  from public.orders
  where id = v_ticket.order_id
  for update;

  if not found then
    raise exception 'ORDER_NOT_FOUND: Pesanan terkait tidak ditemukan.';
  end if;

  -- Validasi transisi ketat sesuai ARCHITECTURE.md
  if v_ticket.status = 'new' and p_new_status = 'preparing' and v_order.order_status = 'pending' then
    update public.kitchen_tickets
    set status = 'preparing', started_at = v_now
    where id = v_ticket.id;

    update public.orders
    set order_status = 'preparing'
    where id = v_order.id;

    insert into public.activity_logs (
      restaurant_id, actor_role, action, entity_type, entity_id, description, created_at
    )
    values (
      v_order.restaurant_id,
      'kitchen',
      'kitchen_preparing',
      'order',
      v_order.id,
      format('Dapur mulai menyiapkan pesanan %s.', v_order.order_number),
      v_now
    );

  elsif v_ticket.status = 'preparing' and p_new_status = 'ready' and v_order.order_status = 'preparing' then
    update public.kitchen_tickets
    set status = 'ready', ready_at = v_now
    where id = v_ticket.id;

    update public.orders
    set order_status = 'ready'
    where id = v_order.id;

    insert into public.activity_logs (
      restaurant_id, actor_role, action, entity_type, entity_id, description, created_at
    )
    values (
      v_order.restaurant_id,
      'kitchen',
      'kitchen_ready',
      'order',
      v_order.id,
      format('Pesanan %s sudah siap disajikan.', v_order.order_number),
      v_now
    );

  else
    raise exception 'INVALID_TRANSITION: Tidak dapat mengubah status tiket dari % ke % (status order: %).',
      v_ticket.status, p_new_status, v_order.order_status;
  end if;

  return jsonb_build_object(
    'ticket_id', v_ticket.id,
    'order_id', v_order.id,
    'order_number', v_order.order_number,
    'ticket_status', p_new_status,
    'order_status', p_new_status,
    'updated_at', v_now
  );
end;
$$;

-- 2. complete_order (hanya dari ready, kosongkan meja)
create or replace function public.complete_order(
  p_order_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_lock_key constant bigint := 847291001;
  v_is_resetting boolean;
  v_order public.orders%rowtype;
  v_now timestamptz := now();
begin
  perform pg_advisory_xact_lock_shared(v_lock_key);

  select is_resetting into v_is_resetting
  from public.demo_state
  order by last_reset_at desc
  limit 1;

  if coalesce(v_is_resetting, false) then
    raise exception 'DEMO_RESETTING: Data demo sedang diperbarui, silakan coba sesaat lagi.';
  end if;

  if p_order_id is null then
    raise exception 'INVALID_ORDER_ID: ID pesanan wajib diisi.';
  end if;

  select * into v_order
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'ORDER_NOT_FOUND: Pesanan tidak ditemukan.';
  end if;

  if v_order.order_status <> 'ready' then
    raise exception 'INVALID_TRANSITION: Pesanan hanya dapat diselesaikan saat status ready (status saat ini: %).',
      v_order.order_status;
  end if;

  update public.orders
  set order_status = 'completed', completed_at = v_now
  where id = v_order.id;

  if v_order.table_id is not null then
    update public.restaurant_tables
    set status = 'available'
    where id = v_order.table_id;
  end if;

  insert into public.activity_logs (
    restaurant_id, actor_role, action, entity_type, entity_id, description, created_at
  )
  values (
    v_order.restaurant_id,
    'cashier',
    'order_completed',
    'order',
    v_order.id,
    format('Pesanan %s selesai diserahkan kepada pelanggan.', v_order.order_number),
    v_now
  );

  return jsonb_build_object(
    'order_id', v_order.id,
    'order_number', v_order.order_number,
    'order_status', 'completed',
    'table_id', v_order.table_id,
    'completed_at', v_now
  );
end;
$$;

-- 3. cancel_order (hanya saat pending, payment jadi refunded, kosongkan meja)
create or replace function public.cancel_order(
  p_order_id uuid,
  p_reason text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_lock_key constant bigint := 847291001;
  v_is_resetting boolean;
  v_order public.orders%rowtype;
  v_clean_reason text;
  v_now timestamptz := now();
begin
  perform pg_advisory_xact_lock_shared(v_lock_key);

  select is_resetting into v_is_resetting
  from public.demo_state
  order by last_reset_at desc
  limit 1;

  if coalesce(v_is_resetting, false) then
    raise exception 'DEMO_RESETTING: Data demo sedang diperbarui, silakan coba sesaat lagi.';
  end if;

  if p_order_id is null then
    raise exception 'INVALID_ORDER_ID: ID pesanan wajib diisi.';
  end if;

  v_clean_reason := nullif(left(trim(coalesce(p_reason, '')), 150), '');

  select * into v_order
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'ORDER_NOT_FOUND: Pesanan tidak ditemukan.';
  end if;

  if v_order.order_status <> 'pending' then
    raise exception 'INVALID_TRANSITION: Pesanan hanya dapat dibatalkan saat status pending (status saat ini: %).',
      v_order.order_status;
  end if;

  update public.kitchen_tickets
  set status = 'cancelled'
  where order_id = v_order.id;

  update public.payments
  set payment_status = 'refunded'
  where order_id = v_order.id;

  update public.orders
  set order_status = 'cancelled', payment_status = 'refunded'
  where id = v_order.id;

  if v_order.table_id is not null then
    update public.restaurant_tables
    set status = 'available'
    where id = v_order.table_id;
  end if;

  insert into public.activity_logs (
    restaurant_id, actor_role, action, entity_type, entity_id, description, created_at
  )
  values (
    v_order.restaurant_id,
    'cashier',
    'order_cancelled',
    'order',
    v_order.id,
    case
      when v_clean_reason is not null then
        format('Pesanan %s dibatalkan dan pembayaran di-refund. Alasan: %s', v_order.order_number, v_clean_reason)
      else
        format('Pesanan %s dibatalkan dan pembayaran di-refund.', v_order.order_number)
    end,
    v_now
  );

  return jsonb_build_object(
    'order_id', v_order.id,
    'order_number', v_order.order_number,
    'order_status', 'cancelled',
    'payment_status', 'refunded',
    'ticket_status', 'cancelled',
    'table_id', v_order.table_id
  );
end;
$$;

-- Keamanan: hanya service_role yang boleh memanggil
revoke execute on function public.update_kitchen_status(uuid, text) from public, anon, authenticated;
grant execute on function public.update_kitchen_status(uuid, text) to service_role;

revoke execute on function public.complete_order(uuid) from public, anon, authenticated;
grant execute on function public.complete_order(uuid) to service_role;

revoke execute on function public.cancel_order(uuid, text) from public, anon, authenticated;
grant execute on function public.cancel_order(uuid, text) to service_role;
