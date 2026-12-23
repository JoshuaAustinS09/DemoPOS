-- Siteworthy Restaurant POS — RPC create_paid_order
-- Advisory lock ID bersama seluruh RPC tulis & reset_demo: 847291001

create sequence if not exists public.order_number_seq
  as bigint
  start with 1
  increment by 1
  no cycle;

create or replace function public.create_paid_order(
  p_order_type text,
  p_table_id uuid,
  p_payment_method text,
  p_discount_percent integer,
  p_items jsonb,
  p_idempotency_key text,
  p_notes text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_lock_key constant bigint := 847291001;
  v_restaurant_id uuid;
  v_is_resetting boolean;
  v_existing public.orders%rowtype;
  v_existing_payment_method text;
  v_table_id uuid := null;
  v_table_number text := null;
  v_table_status text := null;
  v_item jsonb;
  v_product_id uuid;
  v_quantity integer;
  v_item_notes text;
  v_product public.products%rowtype;
  v_subtotal numeric(12,2) := 0;
  v_discount numeric(12,2) := 0;
  v_total numeric(12,2) := 0;
  v_line_subtotal numeric(12,2);
  v_order_id uuid;
  v_order_number text;
  v_clean_notes text;
  v_item_count integer := 0;
  v_normalized_items jsonb := '[]'::jsonb;
  v_now timestamptz := now();
  v_today_wib text;
begin
  -- 1. Shared advisory lock agar tidak bertabrakan dengan reset_demo()
  perform pg_advisory_xact_lock_shared(v_lock_key);

  -- 2. Pastikan demo tidak sedang dalam proses reset
  select is_resetting into v_is_resetting
  from public.demo_state
  order by last_reset_at desc
  limit 1;

  if coalesce(v_is_resetting, false) then
    raise exception 'DEMO_RESETTING: Data demo sedang diperbarui, silakan coba sesaat lagi.';
  end if;

  -- 3. Validasi dasar input
  if p_idempotency_key is null or char_length(trim(p_idempotency_key)) < 8 or char_length(trim(p_idempotency_key)) > 120 then
    raise exception 'INVALID_IDEMPOTENCY_KEY: Idempotency key wajib sepanjang 8-120 karakter.';
  end if;

  p_idempotency_key := trim(p_idempotency_key);

  if p_order_type not in ('dine_in', 'takeaway') then
    raise exception 'INVALID_ORDER_TYPE: Jenis pesanan harus dine_in atau takeaway.';
  end if;

  if p_payment_method not in ('cash', 'qris', 'card') then
    raise exception 'INVALID_PAYMENT_METHOD: Metode pembayaran harus cash, qris, atau card.';
  end if;

  if p_discount_percent is null or p_discount_percent not in (0, 5, 10) then
    raise exception 'INVALID_DISCOUNT: Diskon hanya boleh 0, 5, atau 10 persen.';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'EMPTY_ITEMS: Pesanan harus memiliki minimal 1 produk.';
  end if;

  if jsonb_array_length(p_items) > 50 then
    raise exception 'TOO_MANY_ITEMS: Maksimal 50 baris item per pesanan.';
  end if;

  v_clean_notes := nullif(left(trim(coalesce(p_notes, '')), 300), '');

  -- 4. Cek idempotency key (hindari pesanan ganda)
  select * into v_existing
  from public.orders
  where idempotency_key = p_idempotency_key
  limit 1;

  if found then
    select payment_method into v_existing_payment_method
    from public.payments
    where order_id = v_existing.id
    limit 1;

    return jsonb_build_object(
      'order_id', v_existing.id,
      'order_number', v_existing.order_number,
      'order_type', v_existing.order_type,
      'order_status', v_existing.order_status,
      'payment_status', v_existing.payment_status,
      'payment_method', coalesce(v_existing_payment_method, p_payment_method),
      'table_id', v_existing.table_id,
      'subtotal', v_existing.subtotal,
      'discount', v_existing.discount,
      'total', v_existing.total,
      'created_at', v_existing.created_at,
      'is_duplicate', true
    );
  end if;

  -- 5. Ambil restoran demo aktif
  select id into v_restaurant_id
  from public.restaurants
  order by created_at asc
  limit 1;

  if v_restaurant_id is null then
    raise exception 'RESTAURANT_NOT_FOUND: Data restoran demo tidak ditemukan.';
  end if;

  -- 6. Validasi dan kunci meja jika dine_in
  if p_order_type = 'dine_in' then
    if p_table_id is null then
      raise exception 'TABLE_REQUIRED: Meja wajib dipilih untuk pesanan dine-in.';
    end if;

    select id, table_number, status
    into v_table_id, v_table_number, v_table_status
    from public.restaurant_tables
    where id = p_table_id
      and restaurant_id = v_restaurant_id
    for update;

    if not found then
      raise exception 'TABLE_NOT_FOUND: Meja tidak ditemukan.';
    end if;

    if v_table_status <> 'available' then
      raise exception 'TABLE_UNAVAILABLE: Meja % sedang tidak tersedia (%).', v_table_number, v_table_status;
    end if;
  end if;

  -- 7. Validasi semua item & hitung subtotal dari harga resmi DB
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_item_count := v_item_count + 1;

    begin
      v_product_id := (v_item->>'product_id')::uuid;
    exception when others then
      raise exception 'INVALID_PRODUCT_ID: product_id pada item #% tidak valid.', v_item_count;
    end;

    begin
      v_quantity := (v_item->>'quantity')::integer;
    exception when others then
      raise exception 'INVALID_QUANTITY: quantity pada item #% tidak valid.', v_item_count;
    end;

    if v_quantity is null or v_quantity < 1 or v_quantity > 100 then
      raise exception 'INVALID_QUANTITY: Jumlah item #% harus di antara 1 sampai 100.', v_item_count;
    end if;

    v_item_notes := nullif(left(trim(coalesce(v_item->>'notes', '')), 200), '');

    select * into v_product
    from public.products
    where id = v_product_id
      and restaurant_id = v_restaurant_id
    for share;

    if not found then
      raise exception 'PRODUCT_NOT_FOUND: Produk pada item #% tidak ditemukan.', v_item_count;
    end if;

    if not v_product.is_available then
      raise exception 'PRODUCT_UNAVAILABLE: Produk "%" sedang tidak tersedia.', v_product.name;
    end if;

    v_line_subtotal := round(v_product.price * v_quantity, 2);
    v_subtotal := v_subtotal + v_line_subtotal;

    v_normalized_items := v_normalized_items || jsonb_build_object(
      'product_id', v_product.id,
      'product_name', v_product.name,
      'unit_price', v_product.price,
      'quantity', v_quantity,
      'subtotal', v_line_subtotal,
      'notes', v_item_notes
    );
  end loop;

  -- 8. Hitung diskon & total di server DB
  v_discount := round(v_subtotal * (p_discount_percent::numeric / 100.0), 2);
  v_total := v_subtotal - v_discount;

  -- 9. Generate order_number unik (ORD-YYYYMMDD-NNNN, zona Asia/Jakarta)
  v_today_wib := to_char(v_now at time zone 'Asia/Jakarta', 'YYYYMMDD');
  v_order_number := 'ORD-' || v_today_wib || '-' || lpad(nextval('public.order_number_seq')::text, 4, '0');

  -- 10. Simpan order (tangani race condition idempotency_key bila terjadi)
  begin
    insert into public.orders (
      restaurant_id,
      order_number,
      table_id,
      order_type,
      order_status,
      payment_status,
      subtotal,
      discount,
      total,
      notes,
      idempotency_key,
      created_at
    )
    values (
      v_restaurant_id,
      v_order_number,
      v_table_id,
      p_order_type,
      'pending',
      'paid',
      v_subtotal,
      v_discount,
      v_total,
      v_clean_notes,
      p_idempotency_key,
      v_now
    )
    returning id into v_order_id;
  exception when unique_violation then
    select * into v_existing
    from public.orders
    where idempotency_key = p_idempotency_key
    limit 1;

    if found then
      select payment_method into v_existing_payment_method
      from public.payments
      where order_id = v_existing.id
      limit 1;

      return jsonb_build_object(
        'order_id', v_existing.id,
        'order_number', v_existing.order_number,
        'order_type', v_existing.order_type,
        'order_status', v_existing.order_status,
        'payment_status', v_existing.payment_status,
        'payment_method', coalesce(v_existing_payment_method, p_payment_method),
        'table_id', v_existing.table_id,
        'subtotal', v_existing.subtotal,
        'discount', v_existing.discount,
        'total', v_existing.total,
        'created_at', v_existing.created_at,
        'is_duplicate', true
      );
    end if;
    raise;
  end;

  -- 11. Simpan order_items (snapshot nama & harga)
  insert into public.order_items (
    order_id,
    product_id,
    product_name,
    unit_price,
    quantity,
    subtotal,
    notes
  )
  select
    v_order_id,
    (elem->>'product_id')::uuid,
    elem->>'product_name',
    (elem->>'unit_price')::numeric(12,2),
    (elem->>'quantity')::integer,
    (elem->>'subtotal')::numeric(12,2),
    nullif(elem->>'notes', '')
  from jsonb_array_elements(v_normalized_items) as elem;

  -- 12. Simpan simulasi pembayaran
  insert into public.payments (
    order_id,
    payment_method,
    amount,
    payment_status,
    paid_at
  )
  values (
    v_order_id,
    p_payment_method,
    v_total,
    'paid',
    v_now
  );

  -- 13. Buat kitchen ticket
  insert into public.kitchen_tickets (
    order_id,
    status,
    received_at
  )
  values (
    v_order_id,
    'new',
    v_now
  );

  -- 14. Tandai meja occupied jika dine_in
  if v_table_id is not null then
    update public.restaurant_tables
    set status = 'occupied'
    where id = v_table_id;
  end if;

  -- 15. Catat activity log
  insert into public.activity_logs (
    restaurant_id,
    actor_role,
    action,
    entity_type,
    entity_id,
    description,
    created_at
  )
  values (
    v_restaurant_id,
    'cashier',
    'order_created',
    'order',
    v_order_id,
    case
      when v_table_number is not null then
        format('Pesanan baru %s (%s, Meja %s) dibayar via %s.', v_order_number, p_order_type, v_table_number, upper(p_payment_method))
      else
        format('Pesanan baru %s (%s) dibayar via %s.', v_order_number, p_order_type, upper(p_payment_method))
    end,
    v_now
  );

  return jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_number,
    'order_type', p_order_type,
    'order_status', 'pending',
    'payment_status', 'paid',
    'payment_method', p_payment_method,
    'table_id', v_table_id,
    'subtotal', v_subtotal,
    'discount', v_discount,
    'total', v_total,
    'created_at', v_now,
    'is_duplicate', false
  );
end;
$$;

-- Keamanan: cabut EXECUTE dari public, anon, authenticated; hanya service_role yang boleh memanggil
revoke execute on function public.create_paid_order(text, uuid, text, integer, jsonb, text, text) from public, anon, authenticated;
grant execute on function public.create_paid_order(text, uuid, text, integer, jsonb, text, text) to service_role;

-- Sequence tidak boleh diakses langsung oleh anon/authenticated
revoke all on sequence public.order_number_seq from public, anon, authenticated;
grant usage, select on sequence public.order_number_seq to service_role;
