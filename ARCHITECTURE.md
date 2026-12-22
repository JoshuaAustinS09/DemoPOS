# ARCHITECTURE.md — Siteworthy Restaurant POS

Acuan kebutuhan: `PROJECT_BRIEF.MD`.

## Stack
Next.js (App Router), TypeScript, Tailwind CSS, Lucide, Recharts, Supabase (PostgreSQL, Realtime, Cron).

## Lapisan
```text
UI (/, /cashier, /kitchen, /owner)
 ├─ BACA : Supabase anon client (SELECT saja) + Realtime
 └─ TULIS: Next.js Server Action / Route Handler
             (validasi input + rate limit)
                 └─ PostgreSQL RPC (service role, atomik)
```

## Struktur Folder
```text
src/
  app/                 page.tsx, cashier/, kitchen/, owner/
  components/ui/       komponen dasar
  components/{cashier,kitchen,owner}/
  features/            logika bisnis per domain (orders, products, ...)
  server/              actions, validasi, rate limit (server-only)
  lib/supabase/        client.ts (anon), server.ts (service role)
  types/               tipe database
supabase/
  migrations/
  seed.sql
```

## Data
Tabel: `restaurants`, `categories`, `products`, `restaurant_tables`, `orders`, `order_items`, `payments`, `kitchen_tickets`, `activity_logs`, `demo_state`. Kolom rinci ada di brief §7.

- Primary key UUID, foreign key, check constraint (quantity > 0, nilai uang >= 0).
- Uang: `NUMERIC(12,2)`. Waktu: `TIMESTAMPTZ`; batas "hari ini" memakai `Asia/Jakarta`.
- `order_items` menyimpan snapshot nama dan harga.
- Index: `orders(created_at)`, `orders(order_status)`, `order_items(order_id)`, `kitchen_tickets(status)`, `products(category_id)`.

## Alur Tulis
| RPC | Tugas |
|---|---|
| `create_paid_order` | Cek idempotency key, ketersediaan produk, dan meja; hitung total di DB; buat order, items, payment, ticket, log; tandai meja occupied |
| `update_kitchen_status` | Kunci baris, validasi transisi, sinkronkan status order, catat log |
| `complete_order` / `cancel_order` | Tutup order, atur meja dan pembayaran, catat log |
| `upsert_product` | Tambah/ubah produk, harga, kategori, ketersediaan, catat log |
| `reset_demo` | Kembalikan data awal |

Checkout adalah satu transaksi: gagal satu, batal semua.

## Status
| Aksi | Order | Ticket |
|---|---|---|
| Checkout berhasil | pending | new |
| Start Preparing | preparing | preparing |
| Mark as Ready | ready | ready |
| Selesaikan | completed | ready |
| Batalkan | cancelled | cancelled |

Transisi di luar tabel ditolak di database.

## Realtime
| Workspace | Tabel |
|---|---|
| Kasir | orders, kitchen_tickets, products, restaurant_tables |
| Dapur | kitchen_tickets, orders |
| Owner | orders, payments, products, activity_logs |

- Semua workspace juga memantau `demo_state`. Owner memantau `restaurant_tables` untuk ringkasan meja.
- Tabel harus masuk publication `supabase_realtime` dan punya policy SELECT untuk anon.
- Event hanya pemicu untuk fetch ulang. Fetch ulang juga saat reconnect.
- Unsubscribe saat komponen dilepas. Notifikasi dapur dideduplikasi per ticket ID.

## Reset
- Supabase Cron memanggil `reset_demo()` pukul 00, 06, 12, 18 WIB. Dalam UTC: `0 5,11,17,23 * * *`.
- Satu transaksi dengan advisory lock. Jika gagal, rollback.
- RPC tulis harus memakai lock yang sama (mode shared) agar tidak bertabrakan dengan reset.
- `generation` naik; client mengosongkan keranjang dan memuat ulang data. Client juga mengecek generation saat reconnect.

## Keamanan
- RLS aktif di semua tabel. Anon hanya boleh SELECT data demo.
- Cabut `EXECUTE` RPC dari `public`, `anon`, `authenticated`.
- Rate limit disimpan di database atau store eksternal, bukan memori server.
- Batasi panjang teks dari pengunjung (catatan, nama produk) karena terlihat oleh semua orang.
- Pemilihan role bukan autentikasi.

## Env
```text
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=    # server saja
```

## Keputusan Usulan (belum disetujui)
Bagian ini mengisi celah yang belum diatur brief. Alur di atas sudah mengasumsikan usulan ini.

| # | Celah | Usulan |
|---|---|---|
| 1 | Siapa yang menyelesaikan order | Kasir menekan "Selesaikan" saat status ready |
| 2 | Kapan meja kosong lagi | Saat order completed atau cancelled |
| 3 | Aturan pembatalan | Hanya kasir, hanya saat pending; payment jadi refunded |
| 4 | Sumber diskon | Pilihan preset (0%, 5%, 10%), dihitung di DB |
| 5 | Idempotency key tidak ada di skema | Tambah `orders.idempotency_key` UNIQUE |
| 6 | Produk tambahan/editan saat reset | Kembalikan seluruh produk persis seperti seed |
| 7 | Gambar produk baru | Pilih dari gambar bawaan, tanpa upload publik |
| 8 | Hitungan pendapatan | Hanya payment `paid` |
