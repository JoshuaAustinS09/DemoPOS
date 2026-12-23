-- Siteworthy Restaurant POS — RPC upsert_product
-- Advisory lock ID bersama seluruh RPC tulis & reset_demo: 847291001

create or replace function public.upsert_product(
  p_product_id uuid,
  p_category_id uuid,
  p_name text,
  p_description text,
  p_price numeric,
  p_image_url text,
  p_is_available boolean
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_lock_key constant bigint := 847291001;
  v_is_resetting boolean;
  v_restaurant_id uuid;
  v_clean_name text;
  v_clean_desc text;
  v_clean_image text;
  v_existing public.products%rowtype;
  v_result public.products%rowtype;
  v_action text;
  v_log_desc text;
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

  select id into v_restaurant_id
  from public.restaurants
  order by created_at asc
  limit 1;

  if v_restaurant_id is null then
    raise exception 'RESTAURANT_NOT_FOUND: Data restoran demo tidak ditemukan.';
  end if;

  -- Validasi input
  v_clean_name := trim(coalesce(p_name, ''));
  if char_length(v_clean_name) < 1 or char_length(v_clean_name) > 120 then
    raise exception 'INVALID_NAME: Nama produk wajib 1-120 karakter.';
  end if;

  v_clean_desc := nullif(left(trim(coalesce(p_description, '')), 400), '');

  if p_price is null or p_price < 0 or p_price > 99999999 then
    raise exception 'INVALID_PRICE: Harga produk tidak valid.';
  end if;

  v_clean_image := nullif(trim(coalesce(p_image_url, '')), '');
  if v_clean_image is not null then
    if char_length(v_clean_image) > 300 or v_clean_image not like '/images/products/%' then
      raise exception 'INVALID_IMAGE_URL: Gambar produk harus dipilih dari katalog bawaan.';
    end if;
  end if;

  if p_category_id is null or not exists (
    select 1 from public.categories
    where id = p_category_id and restaurant_id = v_restaurant_id
  ) then
    raise exception 'CATEGORY_NOT_FOUND: Kategori produk tidak ditemukan.';
  end if;

  if p_product_id is null then
    insert into public.products (
      restaurant_id,
      category_id,
      name,
      description,
      price,
      image_url,
      is_available
    )
    values (
      v_restaurant_id,
      p_category_id,
      v_clean_name,
      v_clean_desc,
      round(p_price, 2),
      v_clean_image,
      coalesce(p_is_available, true)
    )
    returning * into v_result;

    v_action := 'product_created';
    v_log_desc := format('Produk baru "%s" ditambahkan (Rp %s).', v_result.name, to_char(v_result.price, 'FM999,999,999'));
  else
    select * into v_existing
    from public.products
    where id = p_product_id and restaurant_id = v_restaurant_id
    for update;

    if not found then
      raise exception 'PRODUCT_NOT_FOUND: Produk tidak ditemukan.';
    end if;

    update public.products
    set
      category_id = p_category_id,
      name = v_clean_name,
      description = v_clean_desc,
      price = round(p_price, 2),
      image_url = coalesce(v_clean_image, v_existing.image_url),
      is_available = coalesce(p_is_available, v_existing.is_available)
    where id = v_existing.id
    returning * into v_result;

    if v_existing.is_available is distinct from v_result.is_available
      and v_existing.name = v_result.name
      and v_existing.price = v_result.price
      and v_existing.category_id = v_result.category_id
      and coalesce(v_existing.description, '') = coalesce(v_result.description, '')
      and coalesce(v_existing.image_url, '') = coalesce(v_result.image_url, '')
    then
      v_action := 'product_availability_changed';
      v_log_desc := format(
        'Ketersediaan produk "%s" diubah menjadi %s.',
        v_result.name,
        case when v_result.is_available then 'tersedia' else 'tidak tersedia' end
      );
    else
      v_action := 'product_updated';
      v_log_desc := format(
        'Produk "%s" diperbarui (Rp %s, %s).',
        v_result.name,
        to_char(v_result.price, 'FM999,999,999'),
        case when v_result.is_available then 'tersedia' else 'tidak tersedia' end
      );
    end if;
  end if;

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
    'owner',
    v_action,
    'product',
    v_result.id,
    v_log_desc,
    v_now
  );

  return to_jsonb(v_result);
end;
$$;

revoke execute on function public.upsert_product(uuid, uuid, text, text, numeric, text, boolean) from public, anon, authenticated;
grant execute on function public.upsert_product(uuid, uuid, text, text, numeric, text, boolean) to service_role;
