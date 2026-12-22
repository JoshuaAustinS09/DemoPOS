-- Siteworthy Restaurant POS — Demo Seed Data
-- Restoran: Rasa & Co. Kitchen
-- Idempotent: aman dijalankan ulang.

-- 1. Restaurant
insert into public.restaurants (id, name, description, address, phone)
values (
  '00000000-0000-0000-0000-000000000001',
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

-- 2. Categories (6 kategori)
insert into public.categories (id, restaurant_id, name, description, display_order)
values
  ('00000000-0000-0000-0001-000000000001', '00000000-0000-0000-0000-000000000001', 'Rice Bowls', 'Sajian nasi hangat dengan lauk praktis dan bumbu khas.', 1),
  ('00000000-0000-0000-0001-000000000002', '00000000-0000-0000-0000-000000000001', 'Hidangan Utama', 'Menu utama khas Indonesia untuk makan siang dan malam.', 2),
  ('00000000-0000-0000-0001-000000000003', '00000000-0000-0000-0000-000000000001', 'Makanan Ringan', 'Camilan gurih dan renyah untuk teman berbagi.', 3),
  ('00000000-0000-0000-0001-000000000004', '00000000-0000-0000-0000-000000000001', 'Hidangan Penutup', 'Dessert manis dan segar penutup santapan.', 4),
  ('00000000-0000-0000-0001-000000000005', '00000000-0000-0000-0000-000000000001', 'Kopi', 'Racikan kopi espresso dan susu favorit.', 5),
  ('00000000-0000-0000-0001-000000000006', '00000000-0000-0000-0000-000000000001', 'Minuman Non-Kopi', 'Minuman segar teh, matcha, dan cokelat.', 6)
on conflict (id) do update set
  name = excluded.name,
  description = excluded.description,
  display_order = excluded.display_order;

-- 3. Products (24 produk sesuai public/images/products/*.jpeg)
insert into public.products (id, restaurant_id, category_id, name, description, price, image_url, is_available)
values
  -- Rice Bowls
  ('00000000-0000-0000-0002-000000000001', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0001-000000000001',
   'Rice Bowl Ayam Sambal Matah', 'Ayam goreng renyah di atas nasi putih hangat dengan sambal matah segar, timun, dan telur mata sapi.', 38000, '/images/products/rice-bowl-ayam-sambal-matah.jpeg', true),
  ('00000000-0000-0000-0002-000000000002', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0001-000000000001',
   'Rice Bowl Sapi Lada Hitam', 'Irisan daging sapi tumis saus lada hitam dengan paprika dan bawang bombay di atas nasi pulen.', 48000, '/images/products/rice-bowl-sapi-lada-hitam.jpeg', true),
  ('00000000-0000-0000-0002-000000000003', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0001-000000000001',
   'Rice Bowl Chicken Teriyaki', 'Ayam panggang saus teriyaki manis gurih dengan brokoli rebus, acar lobak, dan wijen sangrai.', 40000, '/images/products/rice-bowl-chicken-teriyaki.jpeg', true),
  ('00000000-0000-0000-0002-000000000004', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0001-000000000001',
   'Rice Bowl Gyudon Telur', 'Daging sapi slice gurih dengan bawang karamelisasi dan telur onsen lembut di atas nasi hangat.', 52000, '/images/products/rice-bowl-gyudon-telur.jpeg', true),

  -- Hidangan Utama
  ('00000000-0000-0000-0002-000000000005', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0001-000000000002',
   'Nasi Goreng Kampung', 'Nasi goreng kecap klasik lengkap dengan telur mata sapi, dua tusuk sate ayam, dan kerupuk udang.', 42000, '/images/products/nasi-goreng-kampung.jpeg', true),
  ('00000000-0000-0000-0002-000000000006', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0001-000000000002',
   'Mie Goreng Jawa', 'Mie telur goreng bumbu Jawa dengan suwiran ayam, sawi, kol, tauge, bawang goreng, dan jeruk nipis.', 38000, '/images/products/mie-goreng-jawa.jpeg', true),
  ('00000000-0000-0000-0002-000000000007', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0001-000000000002',
   'Ayam Bakar Madu', 'Ayam bakar olesan madu karamelisasi disajikan dengan nasi putih, lalapan segar, dan sambal merah.', 46000, '/images/products/ayam-bakar-madu.jpeg', true),
  ('00000000-0000-0000-0002-000000000008', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0001-000000000002',
   'Soto Ayam Lamongan', 'Kuah kuning gurih hangat berisi suwiran ayam, soun, telur rebus, kol, bawang goreng, dan bubuk koya.', 36000, '/images/products/soto-ayam-lamongan.jpeg', true),

  -- Makanan Ringan
  ('00000000-0000-0000-0002-000000000009', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0001-000000000003',
   'Pisang Goreng Keju', 'Pisang goreng keemasan renyah dengan taburan keju parut melimpah dan siraman susu cokelat.', 24000, '/images/products/pisang-goreng-keju.jpeg', true),
  ('00000000-0000-0000-0002-000000000010', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0001-000000000003',
   'Tahu Cabe Garam', 'Tahu goreng dadu renyah tumis bawang putih cincang, cabai rawit, dan daun bawang.', 22000, '/images/products/tahu-cabe-garam.jpeg', true),
  ('00000000-0000-0000-0002-000000000011', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0001-000000000003',
   'Kentang Goreng Truffle', 'Kentang goreng shoestring dengan herbs dan parmesan, disajikan bersama saus garlic aioli.', 28000, '/images/products/kentang-goreng-truffle.jpeg', true),
  ('00000000-0000-0000-0002-000000000012', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0001-000000000003',
   'Cireng Rujak', 'Cireng renyah kenyal disajikan dengan cocolan sambal rujak asam manis pedas.', 20000, '/images/products/cireng-rujak.jpeg', true),

  -- Hidangan Penutup
  ('00000000-0000-0000-0002-000000000013', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0001-000000000004',
   'Es Cendol Panna Cotta', 'Panna cotta santan pandan lembut dengan topping cendol hijau dan sirup gula aren.', 29000, '/images/products/es-cendol-panacotta.jpeg', true),
  ('00000000-0000-0000-0002-000000000014', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0001-000000000004',
   'Brownies Es Krim', 'Brownies cokelat panggang hangat dengan satu scoop es krim vanilla bean dan taburan kakao.', 32000, '/images/products/brownies-es-krim.jpeg', true),
  ('00000000-0000-0000-0002-000000000015', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0001-000000000004',
   'Roti Bakar Cokelat', 'Roti susu tebal panggang keemasan isi cokelat leleh dan irisan pisang manis.', 25000, '/images/products/roti-bakar-cokelat.jpeg', true),
  ('00000000-0000-0000-0002-000000000016', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0001-000000000004',
   'Mango Sago', 'Dessert dingin mangga segar potong dadu dengan mutiara sagu dan kuah santan mangga creamy.', 30000, '/images/products/mango-sago.jpeg', true),

  -- Kopi
  ('00000000-0000-0000-0002-000000000017', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0001-000000000005',
   'Es Kopi Susu Gula Aren', 'Espresso double shot berpadu susu segar creamy dan gula aren organik khas nusantara.', 24000, '/images/products/es-kopi-susu-gula-aren.jpeg', true),
  ('00000000-0000-0000-0002-000000000018', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0001-000000000005',
   'Caffe Latte (Hot)', 'Espresso lembut dengan microfoam susu hangat bertekstur halus dan latte art.', 28000, '/images/products/caffe-latte-hot.jpeg', true),
  ('00000000-0000-0000-0002-000000000019', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0001-000000000005',
   'Iced Americano', 'Kopi hitam espresso dingin menyegarkan dengan crema tipis di atas es kristal.', 22000, '/images/products/iced-americano.jpeg', true),
  ('00000000-0000-0000-0002-000000000020', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0001-000000000005',
   'Caramel Macchiato (Iced)', 'Susu dingin berlapis espresso dan siraman saus karamel manis gurih.', 32000, '/images/products/caramel-macchiato-iced.jpeg', true),

  -- Minuman Non-Kopi
  ('00000000-0000-0000-0002-000000000021', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0001-000000000006',
   'Es Teh Lemon', 'Teh seduh dingin menyegarkan dengan perasan dan irisan lemon segar serta daun mint.', 18000, '/images/products/es-teh-lemon.jpeg', true),
  ('00000000-0000-0000-0002-000000000022', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0001-000000000006',
   'Matcha Latte (Iced)', 'Matcha Jepang pilihan berlapis susu segar dingin yang lembut dan tidak pahit.', 30000, '/images/products/matcha-latte-iced.jpeg', true),
  ('00000000-0000-0000-0002-000000000023', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0001-000000000006',
   'Lychee Tea (Iced)', 'Teh harum dingin dengan buah leci utuh manis dan garnish daun mint segar.', 24000, '/images/products/lychee-tea-iced.jpeg', true),
  ('00000000-0000-0000-0002-000000000024', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0001-000000000006',
   'Es Cokelat Klasik', 'Minuman cokelat pekat dingin bertekstur lembut dengan taburan bubuk kakao.', 26000, '/images/products/es-cokelat-klasik.jpeg', true)
on conflict (id) do update set
  category_id = excluded.category_id,
  name = excluded.name,
  description = excluded.description,
  price = excluded.price,
  image_url = excluded.image_url,
  is_available = excluded.is_available;

-- 4. Restaurant Tables (10 meja, semua available)
insert into public.restaurant_tables (id, restaurant_id, table_number, capacity, status)
values
  ('00000000-0000-0000-0003-000000000001', '00000000-0000-0000-0000-000000000001', 'T-01', 2, 'available'),
  ('00000000-0000-0000-0003-000000000002', '00000000-0000-0000-0000-000000000001', 'T-02', 2, 'available'),
  ('00000000-0000-0000-0003-000000000003', '00000000-0000-0000-0000-000000000001', 'T-03', 4, 'available'),
  ('00000000-0000-0000-0003-000000000004', '00000000-0000-0000-0000-000000000001', 'T-04', 4, 'available'),
  ('00000000-0000-0000-0003-000000000005', '00000000-0000-0000-0000-000000000001', 'T-05', 4, 'available'),
  ('00000000-0000-0000-0003-000000000006', '00000000-0000-0000-0000-000000000001', 'T-06', 4, 'available'),
  ('00000000-0000-0000-0003-000000000007', '00000000-0000-0000-0000-000000000001', 'T-07', 6, 'available'),
  ('00000000-0000-0000-0003-000000000008', '00000000-0000-0000-0000-000000000001', 'T-08', 6, 'available'),
  ('00000000-0000-0000-0003-000000000009', '00000000-0000-0000-0000-000000000001', 'T-09', 2, 'available'),
  ('00000000-0000-0000-0003-000000000010', '00000000-0000-0000-0000-000000000001', 'T-10', 8, 'available')
on conflict (id) do update set
  table_number = excluded.table_number,
  capacity = excluded.capacity,
  status = excluded.status;

-- 5. Demo State (1 baris awal)
insert into public.demo_state (id, generation, last_reset_at, next_reset_at, is_resetting)
values (
  '00000000-0000-0000-0009-000000000001',
  1,
  now(),
  -- Batas 6 jam berikutnya dalam zona Asia/Jakarta (00, 06, 12, 18 WIB)
  (
    date_trunc('day', now() at time zone 'Asia/Jakarta')
    + make_interval(hours => (((extract(hour from (now() at time zone 'Asia/Jakarta'))::int / 6) + 1) * 6))
  ) at time zone 'Asia/Jakarta',
  false
)
on conflict (id) do nothing;
