# TASKS.md — Daftar Tugas Siteworthy Restaurant POS

Dokumen ini menjadi pusat pelacakan progres pengembangan **DemoPOS (`Rasa & Co. Kitchen`)**.
Status yang digunakan: `TODO` | `IN_PROGRESS` | `REVIEW` | `BLOCKED` | `DONE`.

---

## Ringkasan Progres

| Tahap | Fokus | Status |
|---|---|---|
| Tahap 0 | Dokumentasi & Perencanaan | `DONE` |
| Tahap 1 | Fondasi Project, Supabase & Navigasi | `TODO` |
| Tahap 2 | Logika Backend, RPC & Keamanan Demo | `TODO` |
| Tahap 3 | Ruang Kerja Kasir (`/cashier`) | `TODO` |
| Tahap 4 | Ruang Kerja Dapur (`/kitchen`) | `TODO` |
| Tahap 5 | Ruang Kerja Pemilik (`/owner`) | `TODO` |
| Tahap 6 | Auto-Reset Demo (6 Jam) | `TODO` |
| Tahap 7 | Pengujian Multi-Perangkat & Deployment | `TODO` |

---

## Tahap 0 — Dokumentasi & Perencanaan

- [x] **T0-01** (`DONE`, P0) Baca `PROJECT_BRIEF.MD` dan buat `AGENTS.md`, `README.md`, `ARCHITECTURE.md`, `TASKS.md`.
  - **Acceptance Criteria:** Keempat file tersedia, saling terhubung, mengikuti aturan `PROJECT_BRIEF.MD` dan `AI-Memory`, serta memuat spesifikasi kompatibilitas PC, Laptop, dan Tablet (iPad / Android Tab).

---

## Tahap 1 — Fondasi

- [ ] **T1-01** (`TODO`, P0) Inisialisasi project Next.js + TypeScript + Tailwind CSS + Lucide + Recharts.
  - **Acceptance Criteria:** Struktur folder sesuai `ARCHITECTURE.md`, `npm run build` / typecheck awal berjalan tanpa error, `.gitignore` mengecualikan `.env*`.
- [ ] **T1-02** (`TODO`, P0) Konfigurasi design tokens, font (`Manrope` & `Inter`), dan utilitas responsif dasar.
  - **Acceptance Criteria:** Palet warna merek & status dari `PROJECT_BRIEF.MD` terdaftar di CSS/Tailwind, `tabular-nums`, `dvh`, `safe-area-inset`, dan print style dasar struk siap.
- [ ] **T1-03** (`TODO`, P0) Konfigurasi Supabase client/server helper & `.env.example`.
  - **Acceptance Criteria:** `client.ts` dan `server.ts` terpisah rapi, tidak ada service role key di kode client, `.env.example` tersedia tanpa nilai rahasia.
- [ ] **T1-04** (`TODO`, P0) Buat database migrations (10 tabel, FK, constraints, indexes, RLS dasar).
  - **Acceptance Criteria:** Semua tabel (`restaurants`, `categories`, `products`, `restaurant_tables`, `orders`, `order_items`, `payments`, `kitchen_tickets`, `activity_logs`, `demo_state`) terbentuk sesuai `ARCHITECTURE.md` + kolom `idempotency_key` di `orders`.
- [ ] **T1-05** (`TODO`, P0) Buat seed data awal **Rasa & Co. Kitchen**.
  - **Acceptance Criteria:** 1 restoran demo, 5–6 kategori, 20–30 produk (harga Rupiah realistis, gambar konsisten, deskripsi, ketersediaan), 8–12 meja, dan baris awal `demo_state` (`generation = 1`).
- [ ] **T1-06** (`TODO`, P0) Bangun halaman `/` (Pemilihan Ruang Kerja) & shell navigasi responsif lintas ruang kerja.
  - **Acceptance Criteria:** Tiga pilihan peran (`Kasir`, `Dapur`, `Pemilik`) tanpa login, identitas demo jelas, simpan preferensi ruang kerja terakhir, nyaman di PC, laptop, tablet (portrait & landscape), dan ponsel.

---

## Tahap 2 — Logika Backend & RPC

- [ ] **T2-01** (`TODO`, P0) Layanan pembacaan data produk, kategori, meja, dan pesanan (typed).
  - **Acceptance Criteria:** Query terpisah di `src/lib/services/` dengan tipe TypeScript ketat tanpa `any` tidak perlu.
- [ ] **T2-02** (`TODO`, P0) PostgreSQL RPC `create_order_and_checkout` + validasi idempotency & snapshot transaksi.
  - **Acceptance Criteria:** Perhitungan subtotal/diskon/total dilakukan di server dari harga DB; pesanan ganda dengan `idempotency_key` sama dicegah; `orders`, `order_items` (snapshot), `payments` (simulasi), `kitchen_tickets` (`new`), update meja `occupied`, dan `activity_logs` berjalan atomik.
- [ ] **T2-03** (`TODO`, P0) PostgreSQL RPC `update_kitchen_ticket_status` & sinkronisasi status order.
  - **Acceptance Criteria:** Validasi transisi ketat (`new → preparing → ready`), tidak bisa balik dari `ready` ke `new`, aman terhadap update bersamaan, dan tercatat di `activity_logs`.
- [ ] **T2-04** (`TODO`, P1) Layanan / RPC pengelolaan produk (`manage_product`) untuk ruang kerja Pemilik.
  - **Acceptance Criteria:** Tambah/ubah produk, harga, kategori, dan toggle `is_available` tervalidasi di server serta tercatat di `activity_logs`.
- [ ] **T2-05** (`TODO`, P1) Layanan pembacaan metrik dashboard, tren penjualan, produk terlaris, dan activity log.
  - **Acceptance Criteria:** Semua angka dihitung dari data transaksi DB untuk filter hari ini, 7 hari, dan 30 hari (tanpa hardcode).
- [ ] **T2-06** (`TODO`, P1) RLS ketat, validasi input server, dan rate limiting operasi publik.
  - **Acceptance Criteria:** Anon client tidak bisa menulis sembarangan langsung ke tabel transaksi; input invalid ditolak dengan pesan error terstruktur.

---

## Tahap 3 — Ruang Kerja Kasir (`/cashier`)

- [ ] **T3-01** (`TODO`, P0) Katalog produk dengan pencarian, filter kategori, dan indikator ketersediaan.
  - **Acceptance Criteria:** Produk tidak tersedia tidak dapat ditambahkan ke keranjang; gambar produk rapi dan rasio konsisten; nyaman disentuh di tablet (min 44×44px).
- [ ] **T3-02** (`TODO`, P0) Pilihan jenis pesanan (`Dine-in` / `Takeaway`) & pemilihan meja.
  - **Acceptance Criteria:** `Dine-in` wajib memilih meja `Available`; status meja (`Available`, `Occupied`, `Reserved`) tampil jelas.
- [ ] **T3-03** (`TODO`, P0) Keranjang pesanan lokal (`useCart`) dengan catatan per produk & ringkasan biaya.
  - **Acceptance Criteria:** Tambah/hapus/ubah qty/catatan tidak menulis DB sebelum checkout; tampil harga satuan, subtotal, diskon, total.
- [ ] **T3-04** (`TODO`, P0) Alur checkout & simulasi pembayaran (`Cash`, `QRIS`, `Card`).
  - **Acceptance Criteria:** Memakai RPC atomik + idempotency key, disabled/loading state mencegah double-submit, menampilkan error ramah pengguna bila gagal.
- [ ] **T3-05** (`TODO`, P0) Struk pembayaran digital & dukungan cetak browser (`@media print`).
  - **Acceptance Criteria:** Memuat seluruh detail wajib (nama restoran, nomor pesanan, waktu, tipe, meja bila dine-in, item, qty, harga satuan, subtotal, diskon, total, metode & status bayar) dan tercetak rapi.
- [ ] **T3-06** (`TODO`, P1) Riwayat pesanan & pembaruan status pesanan langsung via Realtime.
  - **Acceptance Criteria:** Menampilkan transaksi & perubahan status (`Pending`, `Preparing`, `Ready`, `Completed`, `Cancelled`) real-time + sinkronisasi ketersediaan produk & status meja.
- [ ] **T3-07** (`TODO`, P0) Adaptasi responsif `/cashier` untuk PC, Laptop, dan Tablet (iPad / Tab).
  - **Acceptance Criteria:** Split-view katalog + keranjang di PC, Laptop & Tablet landscape; sticky bar + drawer keranjang di Tablet portrait; tidak ada horizontal overflow atau auto-zoom input di tablet.

---

## Tahap 4 — Ruang Kerja Dapur (`/kitchen`)

- [ ] **T4-01** (`TODO`, P0) Tampilan KDS dengan pengelompokan `New`, `Preparing`, `Ready`.
  - **Acceptance Criteria:** Menampilkan nomor pesanan besar, meja, jenis pesanan, waktu dibuat, item, qty, dan catatan khusus; kontras & keterbacaan tinggi.
- [ ] **T4-02** (`TODO`, P0) Aksi `Start Preparing` dan `Mark as Ready` via RPC.
  - **Acceptance Criteria:** Transisi status valid, tangani concurrent update, status langsung sinkron ke Kasir dan Pemilik.
- [ ] **T4-03** (`TODO`, P0) Langganan Supabase Realtime & notifikasi pesanan baru.
  - **Acceptance Criteria:** Pesanan baru masuk tanpa refresh, ada penanda & notifikasi visual tanpa duplikasi event yang sama (suara opsional).
- [ ] **T4-04** (`TODO`, P1) Penghitung waktu pesanan (*elapsed timer*).
  - **Acceptance Criteria:** Menampilkan durasi sejak diterima dapur secara informatif tanpa mengubah status otomatis.
- [ ] **T4-05** (`TODO`, P0) Adaptasi responsif `/kitchen` untuk PC, Laptop, dan Tablet (iPad / Tab).
  - **Acceptance Criteria:** 3 kolom penuh (`100dvh`, scroll internal per kolom) di PC, Laptop & Tablet landscape; tab/layout mudah dipindai di Tablet portrait; tombol aksi besar mudah disentuh.

---

## Tahap 5 — Ruang Kerja Pemilik (`/owner`)

- [ ] **T5-01** (`TODO`, P0) Ringkasan dashboard KPI dari database.
  - **Acceptance Criteria:** Pendapatan hari ini, total pesanan, rata-rata nilai pesanan, dan produk terlaris berasal dari data DB nyata dan tersusun ringkas (tidak berlebihan per kartu).
- [ ] **T5-02** (`TODO`, P0) Grafik analisis penjualan (Recharts) + filter periode.
  - **Acceptance Criteria:** Menampilkan pendapatan harian, tren jumlah pesanan, penjualan per metode pembayaran dengan filter `Hari ini`, `7 hari terakhir`, `30 hari terakhir`.
- [ ] **T5-03** (`TODO`, P1) Daftar produk terlaris & tabel transaksi terbaru.
  - **Acceptance Criteria:** Menampilkan data aktual DB; loading, empty, dan error state tertangani.
- [ ] **T5-04** (`TODO`, P0) Pengelolaan produk (lihat, tambah, ubah info/harga/kategori, toggle ketersediaan).
  - **Acceptance Criteria:** Perubahan `is_available` langsung tercermin real-time di `/cashier`.
- [ ] **T5-05** (`TODO`, P1) Ringkasan status meja & riwayat aktivitas (`activity_logs`).
  - **Acceptance Criteria:** Seluruh meja dan aktivitas operasional terbaru tampil & ter-update real-time.
- [ ] **T5-06** (`TODO`, P0) Adaptasi responsif `/owner` untuk PC, Laptop, Tablet (iPad / Tab), dan Ponsel.
  - **Acceptance Criteria:** Grid KPI & grafik menyesuaikan ukuran layar; tabel menggunakan scroll container terisolasi (`overflow-x-auto`) agar halaman utama rapi.

---

## Tahap 6 — Auto-Reset Demo (6 Jam)

- [ ] **T6-01** (`TODO`, P0) Buat PostgreSQL function `reset_demo_data()` atomik dengan advisory lock.
  - **Acceptance Criteria:** Membersihkan transaksi/ticket/payment/log lama, memulihkan meja & produk awal, menaikkan `demo_state.generation`, memperbarui `last_reset_at`/`next_reset_at`, rollback penuh jika gagal, dan dibatasi khusus server/cron.
- [ ] **T6-02** (`TODO`, P0) Jadwalkan Supabase Cron tiap 6 jam (00:00, 06:00, 12:00, 18:00 WIB).
  - **Acceptance Criteria:** Cron berjalan otomatis di server (tidak pernah dipicu dari browser).
- [ ] **T6-03** (`TODO`, P0) Hook pemantauan `demo_state.generation` di seluruh ruang kerja.
  - **Acceptance Criteria:** Saat `generation` berubah, keranjang & state sementara dikosongkan, seluruh data di-refetch, dan notifikasi pembaruan demo tampil.

---

## Tahap 7 — Pengujian & Deployment

- [ ] **T7-01** (`TODO`, P0) Uji **Skenario A** — Transaksi dasar (Kasir dine-in → Dapur & Pemilik).
- [ ] **T7-02** (`TODO`, P0) Uji **Skenario B** — Alur kerja dapur (`New → Preparing → Ready` → sinkron ke Kasir & Pemilik).
- [ ] **T7-03** (`TODO`, P0) Uji **Skenario C** — Perubahan ketersediaan produk (Pemilik → Kasir terkunci).
- [ ] **T7-04** (`TODO`, P0) Uji **Skenario D** — Sinkronisasi 3 tab browser bersamaan tanpa reload manual.
- [ ] **T7-05** (`TODO`, P0) Uji **Skenario E** — Auto-reset terkontrol, deteksi `generation` baru, dan pembersihan keranjang.
- [ ] **T7-06** (`TODO`, P0) Uji **Skenario F** — Penanganan error (putus koneksi DB/Realtime, double submit, operasi invalid).
- [ ] **T7-07** (`TODO`, P0) Uji kompatibilitas multi-perangkat:
  - PC / Desktop (`≥1440px`)
  - Laptop (`1280px` / `1366px`)
  - Tablet iPad / Android Tab — *landscape* (`1024px–1180px`) & *portrait* (`768px–834px`)
  - Ponsel (`375px–430px`, terutama `/owner` & `/`)
- [ ] **T7-08** (`TODO`, P1) Persiapan & eksekusi deployment (butuh persetujuan pengguna sebelum deploy).
  - **Acceptance Criteria:** Build production bersih, environment variables lengkap tanpa kebocoran secret, HTTPS aktif, seluruh skenario inti terverifikasi di URL publik.

---

## Definition of Done

Project dianggap selesai apabila seluruh kriteria di `PROJECT_BRIEF.MD` Bagian 18 terpenuhi: ketiga ruang kerja berfungsi real-time dari 1 database bersama, analisis penjualan memakai data DB nyata, reset otomatis 6 jam andal, error handling berjalan, UI profesional, dan tata letak responsif teruji di **PC, laptop, tablet (iPad/Tab), serta ponsel**.

## Test

