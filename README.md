# Siteworthy Restaurant POS — DemoPOS

> **Satu Restoran. Tiga Ruang Kerja. Satu Sistem Terintegrasi.**

Aplikasi demo **Point of Sale (POS) restoran berbasis web** milik **Siteworthy** menggunakan restoran fiktif **Rasa & Co. Kitchen**. Pengunjung dapat langsung mencoba alur kerja operasional restoran secara real-time tanpa login atau registrasi.

**Status Project:** Perencanaan & dokumentasi awal (kode aplikasi belum diinisialisasi).

---

## Ruang Kerja Utama

| Route | Ruang Kerja | Fungsi Utama | Perangkat Utama |
|---|---|---|---|
| `/` | Pemilihan Ruang Kerja | Memilih peran demo (Kasir, Dapur, Pemilik) & navigasi | PC, Laptop, Tablet, Ponsel |
| `/cashier` | Kasir (Cashier) | Katalog menu, pilih meja, keranjang, checkout, simulasi bayar, struk, riwayat | Tablet (iPad/Tab), Laptop, PC |
| `/kitchen` | Dapur (Kitchen / KDS) | Pesanan masuk real-time, grouping `New`/`Preparing`/`Ready`, timer, notifikasi | Tablet (iPad/Tab), Laptop, PC |
| `/owner` | Pemilik (Owner) | Ringkasan dashboard, grafik penjualan, produk terlaris, kelola menu, meja, activity log | PC, Laptop, Tablet (+ Ponsel) |

Semua ruang kerja berbagi **1 database PostgreSQL (Supabase)** dan tersinkronisasi melalui **Supabase Realtime**.

---

## Kompatibilitas Perangkat

Antarmuka dirancang agar nyaman digunakan dan tetap fungsional di:

- **PC / Desktop** (layar lebar `≥1440px`)
- **Laptop** (`1024px–1439px`)
- **Tablet** seperti **iPad & Android Tab** (baik orientasi *landscape* maupun *portrait*, `768px–1023px`, dengan area sentuh minimal 44×44px)
- **Ponsel** (`<768px`), tetap dapat digunakan terutama untuk memantau operasional pada `/owner`

---

## Teknologi yang Direncanakan

| Komponen | Teknologi |
|---|---|
| Frontend | Next.js (App Router), TypeScript |
| Styling & UI | Tailwind CSS, Custom Components, Lucide Icons |
| Tipografi | Manrope (judul) & Inter (isi/tabel/angka) |
| Grafik | Recharts |
| Database | Supabase PostgreSQL |
| Backend Logic | Next.js Server + PostgreSQL RPC |
| Real-time | Supabase Realtime (PostgreSQL Changes) |
| Auto-Reset Demo | Supabase Cron + PostgreSQL Reset Function (tiap 6 jam) |
| Deployment | Platform hosting yang mendukung Next.js & penggunaan komersial |
| Version Control | Git + GitHub |

---

## Dokumentasi Project

| Dokumen | Isi & Fungsi |
|---|---|
| [`AGENTS.md`](./AGENTS.md) | **Wajib dibaca pertama oleh AI agent** di setiap prompt; berisi peta dokumen & aturan kerja. |
| [`PROJECT_BRIEF.MD`](./PROJECT_BRIEF.MD) | Sumber kebutuhan lengkap produk, fitur, data demo, keamanan, UI/UX, dan pengujian. |
| [`ARCHITECTURE.md`](./ARCHITECTURE.md) | Arsitektur sistem, skema 10 tabel DB, RPC, Realtime, auto-reset 6 jam, dan spesifikasi responsif PC/Laptop/Tablet. |
| [`TASKS.md`](./TASKS.md) | Breakdown tugas bertahap (`T0`–`T7`), status, prioritas, dan acceptance criteria. |

---

## Cara Menjalankan (Rencana Setelah Inisialisasi)

> **Catatan:** Repositori saat ini baru berisi dokumentasi. Perintah di bawah akan aktif setelah Tahap 1 (`T1-01` s.d. `T1-05`) di `TASKS.md` selesai dikerjakan.

### Prasyarat

- Node.js (LTS) dan package manager (`npm` atau `pnpm`)
- Akun & project **Supabase** (free tier cukup untuk tahap awal/demo)

### Langkah Setup (Rencana)

1. Install dependency:
   ```bash
   npm install
   ```
2. Salin konfigurasi environment:
   ```bash
   cp .env.example .env.local
   ```
   Isi variabel environment yang dibutuhkan (jangan commit `.env.local`).
3. Jalankan migration & seed database di Supabase (data restoran fiktif **Rasa & Co. Kitchen**: 5–6 kategori, 20–30 produk, 8–12 meja).
4. Jalankan server development:
   ```bash
   npm run dev
   ```
5. Buka `http://localhost:3000` di browser.

---

## Environment Variables (Rencana)

| Variabel | Sisi | Keterangan |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Client & Server | URL project Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Client & Server | Public anon key (dibatasi oleh RLS) |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server Only** | Hanya dipakai untuk proses server/cron tepercaya; **dilarang** terekspos ke client |

---

## Catatan Penting Demo

- Ini adalah **purwarupa demonstrasi**, bukan sistem POS produksi.
- Tidak menggunakan autentikasi asli, data pelanggan asli, maupun payment gateway sungguhan.
- Seluruh pengunjung berbagi data demo yang sama dan data akan di-reset otomatis **setiap 6 jam** (00:00, 06:00, 12:00, 18:00 WIB) melalui server/Supabase Cron.
