-- Siteworthy Restaurant POS — RPC reset_demo()
-- Advisory lock ID bersama seluruh RPC tulis: 847291001
-- Hanya boleh dipanggil oleh service_role / Supabase Cron (bukan dari client).

create or replace function public.reset_demo()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_lock_key constant bigint := 847291001;
  v_demo_id uuid := '00000000-0000-0000-0009-000000000001';
  v_restaurant_id uuid := '00000000-0000-0000-0000-000000000001';
  v_new_generation bigint;
  v_now timestamptz := now();
  v_next_reset_at timestamptz;
begin
  -- 1. Exclusive advisory lock (menunggu RPC tulis yang sedang berjalan selesai)
  perform pg_advisory_xact_lock(v_lock_key);

  -- 2. Tandai demo sedang dalam proses reset
  update public.demo_state
  set is_resetting = true
  where id = v_demo_id;

  -- 3. Hapus seluruh transaksi demo lama & log aktivitas
  delete from public.kitchen_tickets;
  delete from public.payments;
  delete from public.order_items;
  delete from public.orders;
  delete from public.activity_logs;

  -- Bersihkan rate limit lama jika tabel tersedia
  if exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'rate_limits'
  ) then
    delete from public.rate_limits;
  end if;

  -- 4. Reset sequence nomor pesanan
  perform setval('public.order_number_seq', 1, false);

  -- 5. Kembalikan restoran & kategori seed
  insert into public.restaurants (id, name, description, address, phone)
  values (
    v_restaurant_id,
    'Rasa & Co. Kitchen',
    'Restoran kasual modern yang menyajikan makanan rumahan khas Indonesia dan minuman pilihan.',
    'Jl. Senopati No. 42, Jakarta Selatan',
    '021-5550-0142'
  )
  on conflict (id) do update set
    name = excluded.name,
    description = excluded.description,
    address = excluded.address,
    phone = excluded.phone;

  insert into public.categories (id, restaurant_id, name, description, display_order)
  values
    ('00000000-0000-0000-0001-000000000001', v_restaurant_id, 'Rice Bowls', 'Sajian nasi hangat dengan lauk praktis dan bumbu khas.', 1),
    ('00000000-0000-0000-0001-000000000002', v_restaurant_id, 'Hidangan Utama', 'Menu utama khas Indonesia untuk makan siang dan malam.', 2),
    ('00000000-0000-0000-0001-000000000003', v_restaurant_id, 'Makanan Ringan', 'Camilan gurih dan renyah untuk teman berbagi.', 3),
    ('00000000-0000-0000-0001-000000000004', v_restaurant_id, 'Hidangan Penutup', 'Dessert manis dan segar penutup santapan.', 4),
    ('00000000-0000-0000-0001-000000000005', v_restaurant_id, 'Kopi', 'Racikan kopi espresso dan susu favorit.', 5),
    ('00000000-0000-0000-0001-000000000006', v_restaurant_id, 'Minuman Non-Kopi', 'Minuman segar teh, matcha, dan cokelat.', 6)
  on conflict (id) do update set
    name = excluded.name,
    description = excluded.description,
    display_order = excluded.display_order;

  -- 6. Hapus produk tambahan di luar seed, lalu kembalikan 24 produk persis seperti seed
  delete from public.products
  where id not in (
    '00000000-0000-0000-0002-000000000001',
    '00000000-0000-0000-0002-000000000002',
    '00000000-0000-0000-0002-000000000003',
    '00000000-0000-0000-0002-000000000004',
    '00000000-0000-0000-0002-000000000005',
    '00000000-0000-0000-0002-000000000006',
    '00000000-0000-0000-0002-000000000007',
    '00000000-0000-0000-0002-000000000008',
    '00000000-0000-0000-0002-000000000009',
    '00000000-0000-0000-0002-000000000010',
    '00000000-0000-0000-0002-000000000011',
    '00000000-0000-0000-0002-000000000012',
    '00000000-0000-0000-0002-000000000013',
    '00000000-0000-0000-0002-000000000014',
    '00000000-0000-0000-0002-000000000015',
    '00000000-0000-0000-0002-000000000016',
    '00000000-0000-0000-0002-000000000017',
    '00000000-0000-0000-0002-000000000018',
    '00000000-0000-0000-0002-000000000019',
    '00000000-0000-0000-0002-000000000020',
    '00000000-0000-0000-0002-000000000021',
    '00000000-0000-0000-0002-000000000022',
    '00000000-0000-0000-0002-000000000023',
    '00000000-0000-0000-0002-000000000024'
  );

  insert into public.products (id, restaurant_id, category_id, name, description, price, image_url, is_available)
  values
    ('00000000-0000-0000-0002-000000000001', v_restaurant_id, '00000000-0000-0000-0001-000000000001',
     'Rice Bowl Ayam Sambal Matah', 'Ayam goreng renyah di atas nasi putih hangat dengan sambal matah segar, timun, dan telur mata sapi.', 38000, '/images/products/rice-bowl-ayam-sambal-matah.jpeg', true),
    ('00000000-0000-0000-0002-000000000002', v_restaurant_id, '00000000-0000-0000-0001-000000000001',
     'Rice Bowl Sapi Lada Hitam', 'Irisan daging sapi tumis saus lada hitam dengan paprika dan bawang bombay di atas nasi pulen.', 48000, '/images/products/rice-bowl-sapi-lada-hitam.jpeg', true),
    ('00000000-0000-0000-0002-000000000003', v_restaurant_id, '00000000-0000-0000-0001-000000000001',
     'Rice Bowl Chicken Teriyaki', 'Ayam panggang saus teriyaki manis gurih dengan brokoli rebus, acar lobak, dan wijen sangrai.', 40000, '/images/products/rice-bowl-chicken-teriyaki.jpeg', true),
    ('00000000-0000-0000-0002-000000000004', v_restaurant_id, '00000000-0000-0000-0001-000000000001',
     'Rice Bowl Gyudon Telur', 'Daging sapi slice gurih dengan bawang karamelisasi dan telur onsen lembut di atas nasi hangat.', 52000, '/images/products/rice-bowl-gyudon-telur.jpeg', true),

    ('00000000-0000-0000-0002-000000000005', v_restaurant_id, '00000000-0000-0000-0001-000000000002',
     'Nasi Goreng Kampung', 'Nasi goreng kecap klasik lengkap dengan telur mata sapi, dua tusuk sate ayam, dan kerupuk udang.', 42000, '/images/products/nasi-goreng-kampung.jpeg', true),
    ('00000000-0000-0000-0002-000000000006', v_restaurant_id, '00000000-0000-0000-0001-000000000002',
     'Mie Goreng Jawa', 'Mie telur goreng bumbu Jawa dengan suwiran ayam, sawi, kol, tauge, bawang goreng, dan jeruk nipis.', 38000, '/images/products/mie-goreng-jawa.jpeg', true),
    ('00000000-0000-0000-0002-000000000007', v_restaurant_id, '00000000-0000-0000-0001-000000000002',
     'Ayam Bakar Madu', 'Ayam bakar olesan madu karamelisasi disajikan dengan nasi putih, lalapan segar, dan sambal merah.', 46000, '/images/products/ayam-bakar-madu.jpeg', true),
    ('00000000-0000-0000-0002-000000000008', v_restaurant_id, '00000000-0000-0000-0001-000000000002',
     'Soto Ayam Lamongan', 'Kuah kuning gurih hangat berisi suwiran ayam, soun, telur rebus, kol, bawang goreng, dan bubuk koya.', 36000, '/images/products/soto-ayam-lamongan.jpeg', true),

    ('00000000-0000-0000-0002-000000000009', v_restaurant_id, '00000000-0000-0000-0001-000000000003',
     'Pisang Goreng Keju', 'Pisang goreng keemasan renyah dengan taburan keju parut melimpah dan siraman susu cokelat.', 24000, '/images/products/pisang-goreng-keju.jpeg', true),
    ('00000000-0000-0000-0002-000000000010', v_restaurant_id, '00000000-0000-0000-0001-000000000003',
     'Tahu Cabe Garam', 'Tahu goreng dadu renyah tumis bawang putih cincang, cabai rawit, dan daun bawang.', 22000, '/images/products/tahu-cabe-garam.jpeg', true),
    ('00000000-0000-0000-0002-000000000011', v_restaurant_id, '00000000-0000-0000-0001-000000000003',
     'Kentang Goreng Truffle', 'Kentang goreng shoestring dengan herbs dan parmesan, disajikan bersama saus garlic aioli.', 28000, '/images/products/kentang-goreng-truffle.jpeg', true),
    ('00000000-0000-0000-0002-000000000012', v_restaurant_id, '00000000-0000-0000-0001-000000000003',
     'Cireng Rujak', 'Cireng renyah kenyal disajikan dengan cocolan sambal rujak asam manis pedas.', 20000, '/images/products/cireng-rujak.jpeg', true),

    ('00000000-0000-0000-0002-000000000013', v_restaurant_id, '00000000-0000-0000-0001-000000000004',
     'Es Cendol Panna Cotta', 'Panna cotta santan pandan lembut dengan topping cendol hijau dan sirup gula aren.', 29000, '/images/products/es-cendol-panacotta.jpeg', true),
    ('00000000-0000-0000-0002-000000000014', v_restaurant_id, '00000000-0000-0000-0001-000000000004',
     'Brownies Es Krim', 'Brownies cokelat panggang hangat dengan satu scoop es krim vanilla bean dan taburan kakao.', 32000, '/images/products/brownies-es-krim.jpeg', true),
    ('00000000-0000-0000-0002-000000000015', v_restaurant_id, '00000000-0000-0000-0001-000000000004',
     'Roti Bakar Cokelat', 'Roti susu tebal panggang keemasan isi cokelat leleh dan irisan pisang manis.', 25000, '/images/products/roti-bakar-cokelat.jpeg', true),
    ('00000000-0000-0000-0002-000000000016', v_restaurant_id, '00000000-0000-0000-0001-000000000004',
     'Mango Sago', 'Dessert dingin mangga segar potong dadu dengan mutiara sagu dan kuah santan mangga creamy.', 30000, '/images/products/mango-sago.jpeg', true),

    ('00000000-0000-0000-0002-000000000017', v_restaurant_id, '00000000-0000-0000-0001-000000000005',
     'Kopi Susu Gula Aren', 'Espresso double shot berpadu susu segar creamy dan gula aren organik khas nusantara.', 24000, '/images/products/es-kopi-susu-gula-aren.jpeg', true),
    ('00000000-0000-0000-0002-000000000018', v_restaurant_id, '00000000-0000-0000-0001-000000000005',
     'Caffe Latte', 'Espresso lembut dengan microfoam susu bertekstur halus dan aroma kopi seimbang.', 28000, '/images/products/caffe-latte-hot.jpeg', true),
    ('00000000-0000-0000-0002-000000000019', v_restaurant_id, '00000000-0000-0000-0001-000000000005',
     'Americano', 'Kopi hitam espresso klasik dengan rasa bold dan crema tipis.', 22000, '/images/products/iced-americano.jpeg', true),
    ('00000000-0000-0000-0002-000000000020', v_restaurant_id, '00000000-0000-0000-0001-000000000005',
     'Caramel Macchiato', 'Susu creamy berlapis espresso dan siraman saus karamel manis gurih.', 32000, '/images/products/caramel-macchiato-iced.jpeg', true),

    ('00000000-0000-0000-0002-000000000021', v_restaurant_id, '00000000-0000-0000-0001-000000000006',
     'Teh Lemon', 'Teh seduh menyegarkan dengan perasan dan irisan lemon segar serta daun mint.', 18000, '/images/products/es-teh-lemon.jpeg', true),
    ('00000000-0000-0000-0002-000000000022', v_restaurant_id, '00000000-0000-0000-0001-000000000006',
     'Matcha Latte', 'Matcha Jepang pilihan berlapis susu segar yang lembut dan tidak pahit.', 30000, '/images/products/matcha-latte-iced.jpeg', true),
    ('00000000-0000-0000-0002-000000000023', v_restaurant_id, '00000000-0000-0000-0001-000000000006',
     'Lychee Tea', 'Teh harum dengan buah leci utuh manis dan garnish daun mint segar.', 24000, '/images/products/lychee-tea-iced.jpeg', true),
    ('00000000-0000-0000-0002-000000000024', v_restaurant_id, '00000000-0000-0000-0001-000000000006',
     'Cokelat Klasik', 'Minuman cokelat pekat bertekstur lembut dengan taburan bubuk kakao.', 26000, '/images/products/es-cokelat-klasik.jpeg', true)
  on conflict (id) do update set
    category_id = excluded.category_id,
    name = excluded.name,
    description = excluded.description,
    price = excluded.price,
    image_url = excluded.image_url,
    is_available = excluded.is_available;

  -- 7. Kembalikan seluruh meja ke status available
  insert into public.restaurant_tables (id, restaurant_id, table_number, capacity, status)
  values
    ('00000000-0000-0000-0003-000000000001', v_restaurant_id, 'T-01', 2, 'available'),
    ('00000000-0000-0000-0003-000000000002', v_restaurant_id, 'T-02', 2, 'available'),
    ('00000000-0000-0000-0003-000000000003', v_restaurant_id, 'T-03', 4, 'available'),
    ('00000000-0000-0000-0003-000000000004', v_restaurant_id, 'T-04', 4, 'available'),
    ('00000000-0000-0000-0003-000000000005', v_restaurant_id, 'T-05', 4, 'available'),
    ('00000000-0000-0000-0003-000000000006', v_restaurant_id, 'T-06', 4, 'available'),
    ('00000000-0000-0000-0003-000000000007', v_restaurant_id, 'T-07', 6, 'available'),
    ('00000000-0000-0000-0003-000000000008', v_restaurant_id, 'T-08', 6, 'available'),
    ('00000000-0000-0000-0003-000000000009', v_restaurant_id, 'T-09', 2, 'available'),
    ('00000000-0000-0000-0003-000000000010', v_restaurant_id, 'T-10', 8, 'available')
  on conflict (id) do update set
    table_number = excluded.table_number,
    capacity = excluded.capacity,
    status = excluded.status;

  -- 8. Hitung next_reset_at berikutnya (00, 06, 12, 18 WIB)
  v_next_reset_at := (
    date_trunc('day', v_now at time zone 'Asia/Jakarta')
    + make_interval(hours => (((extract(hour from (v_now at time zone 'Asia/Jakarta'))::int / 6) + 1) * 6))
  ) at time zone 'Asia/Jakarta';

  -- 9. Naikkan generation & selesaikan flag reset
  insert into public.demo_state (id, generation, last_reset_at, next_reset_at, is_resetting)
  values (v_demo_id, 1, v_now, v_next_reset_at, false)
  on conflict (id) do update set
    generation = public.demo_state.generation + 1,
    last_reset_at = v_now,
    next_reset_at = v_next_reset_at,
    is_resetting = false
  returning generation into v_new_generation;

  -- 10. Catat activity log awal setelah reset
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
    'system',
    'demo_reset',
    'demo_state',
    v_demo_id,
    format('Data demo direset otomatis ke kondisi awal (generation #%s).', v_new_generation),
    v_now
  );

  return jsonb_build_object(
    'generation', v_new_generation,
    'last_reset_at', v_now,
    'next_reset_at', v_next_reset_at,
    'is_resetting', false
  );
end;
$$;

-- Keamanan: cabut EXECUTE dari public, anon, authenticated; hanya service_role / cron DB
revoke execute on function public.reset_demo() from public, anon, authenticated;
grant execute on function public.reset_demo() to service_role;
