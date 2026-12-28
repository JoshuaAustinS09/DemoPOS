# TASKS.md — Siteworthy Restaurant POS

Status: **Perencanaan**. Centang hanya setelah diuji.
> Kerjakan **1 subbab per sesi** agar konteks tetap hemat dan hasil teruji rapi.

## Tahap 0 — Keputusan & Aset

### 0.1 Keputusan & Hosting
- [x] Setujui/ubah "Keputusan Usulan" di `ARCHITECTURE.md`
- [x] Pilih platform hosting (Vercel untuk demo)

### 0.2 Aset Produk
- [x] Generate/siapkan 24 gambar produk **Rasa & Co. Kitchen** (rasio seragam 4:3)
- [x] Simpan ke `public/images/products/` sesuai nama file (`.jpeg`)

---

## Tahap 1 — Fondasi

### 1.1 Init Project Next.js
- [x] Init Next.js + TypeScript + Tailwind (init di folder sementara lalu pindahkan jika bentrok dengan `README.md`/file `.md`)
- [x] Install dependency inti (`lucide-react`, `recharts`, `@supabase/supabase-js`)
- [x] Pastikan `npm run lint` dan `npm run build` lolos

### 1.2 Konfigurasi Dasar & Env
- [x] Setup Git (pastikan `.gitignore` mengabaikan `.env.local`)
- [x] Buat `.env.example` (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`)
- [x] Siapkan font (`Inter`, `Manrope`) dan palet warna di Tailwind / `globals.css`

### 1.3 Setup Supabase Client
- [x] Buat `src/lib/supabase/client.ts` (anon client untuk baca & realtime)
- [x] Buat `src/lib/supabase/server.ts` (service role, server-only guard)
- [x] Buat kerangka `src/types/` untuk tipe database (`src/types/database.ts`)

### 1.4 Database Migration
- [x] Migration 10 tabel (`restaurants`, `categories`, `products`, `restaurant_tables`, `orders`, `order_items`, `payments`, `kitchen_tickets`, `activity_logs`, `demo_state`)
- [x] Tambah `orders.idempotency_key` UNIQUE, check constraint, foreign key, dan index
- [x] Aktifkan RLS di semua tabel (anon hanya SELECT) dan publication `supabase_realtime`

### 1.5 Seed Data Demo
- [x] `supabase/seed.sql`: **Rasa & Co. Kitchen**
- [x] 6 kategori dan 24 produk (sesuai daftar gambar di `public/images/products/`)
- [x] 8–12 meja (`available`) dan baris awal `demo_state`

### 1.6 Shell Aplikasi & Halaman `/`
- [x] Halaman pilih workspace `/` (3 kartu: Kasir, Dapur, Owner, tanpa login)
- [x] Simpan pilihan workspace terakhir + label demo **Rasa & Co. Kitchen**
- [x] Navigasi/switcher antar workspace (`/cashier`, `/kitchen`, `/owner`)

---

## Tahap 2 — Backend (RPC & Server Actions)

### 2.1 RPC Pesanan & Pembayaran
- [x] `create_paid_order` (advisory lock shared, idempotency key, validasi ketersediaan produk & meja, hitung total + diskon 0/5/10% di DB, buat order/items/payment/ticket/log, tandai meja `occupied`)
- [x] Cabut `EXECUTE` dari `public`, `anon`, `authenticated`

### 2.2 RPC Status Dapur & Penutupan Order
- [x] `update_kitchen_status` (kunci baris, validasi transisi `new → preparing → ready`, sinkron status order, catat log)
- [x] `complete_order` (hanya dari `ready`, kosongkan meja, catat log)
- [x] `cancel_order` (hanya saat `pending`, payment jadi `refunded`, kosongkan meja, catat log)

### 2.3 RPC Pengelolaan Produk & Activity Log
- [x] `upsert_product` (tambah/ubah produk, harga, kategori, ketersediaan, catat log)
- [x] Pastikan semua mutasi penting tercatat rapi di `activity_logs`

### 2.4 Lapisan Server Next.js
- [x] Validasi input di `src/server/` (termasuk batas panjang teks)
- [x] Rate limit berbasis database/store eksternal (bukan memori server)
- [x] Server Actions / Route Handlers memanggil RPC via service role

---

## Tahap 3 — Workspace Kasir (`/cashier`)

### 3.1 Katalog & Filter
- [x] Grid katalog produk (gambar, nama, harga Rupiah, kategori, status)
- [x] Pencarian produk & filter kategori
- [x] Produk tidak tersedia tidak bisa ditambahkan ke keranjang

### 3.2 Jenis Pesanan & Meja
- [x] Toggle `Dine-in` / `Takeaway`
- [x] Pemilihan meja untuk `Dine-in` (status `available` / `occupied` / `reserved`)

### 3.3 Keranjang Pesanan
- [x] Tambah, hapus, ubah jumlah, dan catatan per item
- [x] Pilihan diskon preset (`0%`, `5%`, `10%`)
- [x] Ringkasan subtotal, diskon, total (tidak menulis ke DB sebelum checkout)

### 3.4 Checkout & Simulasi Pembayaran
- [x] Modal/panel ringkasan sebelum bayar
- [x] Pilih metode pembayaran (`Cash`, `QRIS`, `Card`)
- [x] Kirim ke `create_paid_order` dengan idempotency key + loading/error state

### 3.5 Struk & Print
- [x] Struk digital setelah transaksi berhasil (info restoran, order, item, harga, diskon, total, metode)
- [x] Tombol cetak via `window.print()` dengan style print bersih

### 3.6 Riwayat & Status Live
- [x] Daftar riwayat transaksi + status pembayaran & status dapur
- [x] Aksi `Selesaikan` (saat `ready`) dan `Batalkan` (saat `pending`)
- [x] Langganan Realtime (`orders`, `kitchen_tickets`, `products`, `restaurant_tables`) + fetch ulang saat reconnect

---

## Tahap 4 — Workspace Dapur (`/kitchen`)

### 4.1 Papan KDS
- [x] Layout 3 kolom: `New`, `Preparing`, `Ready`
- [x] Kartu tiket menampilkan nomor order, meja/jenis, waktu, item, jumlah, catatan

### 4.2 Aksi Status & Validasi
- [x] Tombol `Start Preparing` dan `Mark as Ready` memanggil `update_kitchen_status`
- [x] Loading & error state per tiket

### 4.3 Realtime, Timer, & Notifikasi
- [x] Langganan Realtime (`kitchen_tickets`, `orders`) + reconnect fetch ulang
- [x] Penghitung waktu (timer) sejak tiket diterima
- [x] Notifikasi visual pesanan baru tanpa duplikat per ticket ID

---

## Tahap 5 — Workspace Owner (`/owner`)

### 5.1 Ringkasan Metrik
- [ ] Pendapatan hari ini (hanya payment `paid`, batas `Asia/Jakarta`)
- [ ] Total pesanan, rata-rata nilai pesanan, dan produk terlaris

### 5.2 Grafik & Filter Periode
- [ ] Grafik pendapatan harian, tren jumlah pesanan, dan penjualan per metode pembayaran (Recharts)
- [ ] Filter periode: Hari ini / 7 hari / 30 hari

### 5.3 Produk Terlaris & Transaksi Terbaru
- [ ] Daftar produk terlaris (nama, jumlah terjual, total penjualan)
- [ ] Tabel transaksi terbaru (nomor, waktu, jenis, total, status bayar & order)

### 5.4 Kelola Produk
- [ ] Daftar produk + tambah/edit produk (nama, deskripsi, harga, kategori, pilih gambar bawaan)
- [ ] Toggle ketersediaan produk (langsung sinkron ke kasir)

### 5.5 Ringkasan Meja & Activity Log
- [ ] Tampilan status seluruh meja (`available`, `occupied`, `reserved`)
- [ ] Daftar riwayat aktivitas (`activity_logs`)
- [ ] Langganan Realtime (`orders`, `payments`, `products`, `activity_logs`, `restaurant_tables`)

---

## Tahap 6 — Reset Demo Otomatis

### 6.1 RPC Reset & Lock
- [ ] `reset_demo()` atomik dengan advisory lock eksklusif (rollback jika gagal)
- [ ] Kembalikan produk, meja, dan hapus transaksi/log lama; naikkan `demo_state.generation`

### 6.2 Penjadwalan Supabase Cron
- [ ] Aktifkan cron jadwal `0 5,11,17,23 * * *` (00, 06, 12, 18 WIB)

### 6.3 Pemantauan Generation di Client
- [ ] Semua workspace memantau `demo_state.generation` (termasuk saat reconnect)
- [ ] Reset keranjang & state sementara, fetch ulang semua data, tampilkan notifikasi reset

### 6.4 Uji Reset
- [ ] Uji `reset_demo()` dan skenario rollback

---

## Tahap 7 — Uji & Deploy

### 7.1 Uji Skenario Utama
- [ ] Skenario A: transaksi dasar
- [ ] Skenario B: alur dapur
- [ ] Skenario C: ketersediaan produk
- [ ] Skenario D: sinkron multi-tab/browser

### 7.2 Uji Keandalan & Error
- [ ] Skenario E: reset otomatis
- [ ] Skenario F: error handling (koneksi putus, double submit, operasi invalid)
- [ ] Uji operasi bersamaan (concurrent status / checkout)

### 7.3 Responsif & QA Visual
- [ ] Cek tampilan desktop, tablet, dan ponsel untuk `/`, `/cashier`, `/kitchen`, `/owner`
- [ ] Pastikan `npm run lint`, type check, dan `npm run build` lolos

### 7.4 Deploy Vercel & Supabase
- [ ] Set environment variables di Vercel
- [ ] Push migration & seed ke Supabase production demo, aktifkan cron
- [ ] Smoke test hasil deploy

---

## Catatan Progres
- **2026-12-28:** Tahap 4 (`4.1`, `4.2`, `4.3`) selesai diimplementasikan (`KitchenTicketCard.tsx`, `KitchenWorkspace.tsx`, `src/app/kitchen/page.tsx`): papan 3 kolom `New`/`Preparing`/`Ready`, aksi `Start Preparing`/`Mark as Ready` via `updateKitchenStatusAction`, loading & error per tiket, timer durasi sejak diterima, Realtime `kitchen_tickets` & `orders` + reconnect, serta notifikasi visual pesanan baru tanpa duplikat per ticket ID. Lolos `tsc --noEmit`. Menunggu uji di browser sebelum dicentang. Berikutnya: **Tahap 5 — Owner** (`5.1`).
