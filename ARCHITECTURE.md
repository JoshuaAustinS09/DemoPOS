# ARCHITECTURE.md — Arsitektur Teknis Siteworthy Restaurant POS

Dokumen ini menjabarkan arsitektur teknis untuk **DemoPOS (`Rasa & Co. Kitchen`)** berdasarkan [`PROJECT_BRIEF.MD`](./PROJECT_BRIEF.MD) serta kebutuhan kompatibilitas penuh di **PC, Laptop, dan Tablet (iPad / Android Tab)**.

> **Status:** Rancangan teknis (belum diimplementasikan dalam kode).

---

## 1. Gambaran Arsitektur Tingkat Tinggi

Satu aplikasi **Next.js** melayani tiga ruang kerja yang terhubung ke **satu database Supabase PostgreSQL** melalui server logic, PostgreSQL RPC (transaksi atomik), dan Supabase Realtime.

```mermaid
flowchart TD
    U["Pengunjung (PC / Laptop / Tablet / Ponsel)"] --> APP["Next.js App Router"]
    APP --> R0["/ — Pilih Ruang Kerja"]
    APP --> R1["/cashier — Ruang Kerja Kasir"]
    APP --> R2["/kitchen — KDS Dapur"]
    APP --> R3["/owner — Dashboard Pemilik"]

    R1 & R2 & R3 --> SVC["Server Actions / Route Handlers & Backend Services"]
    SVC --> RPC["PostgreSQL Functions / RPC (Transaksi Atomik)"]
    RPC --> DB[("Supabase PostgreSQL\n(Single Shared Demo DB)")]
    DB --> RT["Supabase Realtime\n(PostgreSQL Changes)"]
    RT --> R1 & R2 & R3

    CRON["Supabase Cron (Tiap 6 Jam WIB)"] --> RESET["reset_demo_data() RPC\n(Advisory Lock)"]
    RESET --> DB
```

### Prinsip Arsitektur Utama

1. **Single Shared Database:** Tidak ada database terpisah per ruang kerja.
2. **Separation of Concerns:** Pisahkan UI komponen, logika bisnis/service, validasi, dan akses database.
3. **Server as Source of Truth:** Perhitungan subtotal/diskon/total, validasi ketersediaan, transisi status, dan penyimpanan snapshot dilakukan di backend/RPC.
4. **Atomic Operations:** Operasi lintas tabel (checkout, bayar, update status dapur, reset demo) berjalan dalam database transaction.
5. **Realtime + Refetch:** Realtime dipakai untuk memberi sinyal perubahan cepat; data lengkap tetap diambil ulang dari database agar konsisten.
6. **Least Privilege:** Client tidak pernah memegang `SUPABASE_SERVICE_ROLE_KEY`. Penulisan langsung ke tabel dibatasi melalui RLS & RPC.

---

## 2. Ruang Kerja & Routing

| Route | Tujuan | Peran UX |
|---|---|---|
| `/` | Halaman pemilihan ruang kerja & identitas demo `Rasa & Co. Kitchen` | Tanpa login; menyimpan pilihan terakhir (mis. `localStorage`) untuk kenyamanan navigasi |
| `/cashier` | Katalog produk, jenis pesanan, pilih meja, keranjang, checkout simulasi, struk cetak, riwayat, status langsung | Terminal transaksi cepat, ramah sentuhan tablet |
| `/kitchen` | Kitchen Display System (`New`, `Preparing`, `Ready`), penghitung waktu, notifikasi visual (suara opsional) | Keterbacaan tinggi dari jarak jauh, minim navigasi |
| `/owner` | KPI ringkas, grafik penjualan (`hari ini` / `7 hari` / `30 hari`), produk terlaris, transaksi terbaru, CRUD produk, ringkasan meja, activity log | Dashboard operasional bisnis yang bersih |

---

## 3. Rencana Struktur Folder

```text
DemoPOS/
├── src/
│   ├── app/
│   │   ├── layout.tsx              # Font Manrope & Inter, metadata, Global DemoState Listener
│   │   ├── globals.css             # Design tokens Tailwind, warna merek, print stylesheet struk
│   │   ├── page.tsx                # / — Pemilihan ruang kerja
│   │   ├── cashier/page.tsx        # /cashier
│   │   ├── kitchen/page.tsx        # /kitchen
│   │   ├── owner/page.tsx          # /owner
│   │   └── api/                    # Route handlers (jika perlu endpoint HTTP / rate-limit)
│   ├── components/
│   │   ├── ui/                     # Custom UI primitives (Button, Badge, Card, Modal/Drawer, Input, Table)
│   │   ├── layout/                 # WorkspaceShell, NavSwitcher, ResponsiveSidebar/BottomNav, DemoResetBanner
│   │   ├── cashier/                # ProductGrid, CategoryBar, TablePicker, CartPanel/Drawer, PaymentModal, ReceiptView
│   │   ├── kitchen/                # TicketColumn, TicketCard, ElapsedTimer, NewOrderAlert
│   │   └── owner/                  # SummaryStrip, SalesCharts (Recharts), TopProducts, ProductManager, TablesOverview, ActivityFeed
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts           # Browser client (anon key)
│   │   │   ├── server.ts           # Server client (anon/server context)
│   │   │   └── admin.ts            # Server-only helper (jika diperlukan; tidak boleh di-import client)
│   │   ├── services/               # Logika bisnis & pembungkus query/RPC
│   │   ├── validators/             # Validasi input server & client (schema)
│   │   ├── constants/              # Status transitions, label UI, breakpoint config, format Rupiah
│   │   └── utils/                  # Formatter tanggal WIB, idempotency key generator, helper lain
│   ├── hooks/
│   │   ├── useRealtimeSync.ts      # Subscribe/unsubscribe aman + reconnect handling
│   │   ├── useDemoGeneration.ts    # Pantau demo_state.generation & reset state client
│   │   └── useCart.ts              # State keranjang lokal (tidak menulis DB sebelum checkout)
│   └── types/
│       └── database.ts             # TypeScript types untuk seluruh tabel & RPC
├── supabase/
│   ├── migrations/                 # SQL schema, constraints, indexes, RLS, RPC functions
│   └── seed.sql                    # Seed awal Rasa & Co. Kitchen (6 kategori, 20–30 produk, 8–12 meja)
├── public/images/products/         # Aset gambar produk dengan rasio aspek konsisten
├── PROJECT_BRIEF.MD
├── ARCHITECTURE.md
├── TASKS.md
├── README.md
└── AGENTS.md
```

---

## 4. Perancangan Database (Supabase PostgreSQL)

Semua tabel utama menggunakan **UUID** sebagai primary key dan timestamp bertipe **`TIMESTAMPTZ`**.

### 4.1 Diagram Relasi

```mermaid
erDiagram
    restaurants ||--o{ categories : has
    restaurants ||--o{ restaurant_tables : has
    restaurants ||--o{ orders : receives
    restaurants ||--o{ activity_logs : logs
    categories ||--o{ products : contains
    restaurant_tables |o--o{ orders : assigned_to
    orders ||--o{ order_items : contains
    orders ||--o{ payments : paid_by
    orders ||--o{ kitchen_tickets : generates
    products ||--o{ order_items : referenced_by

    demo_state {
        uuid id PK
        bigint generation
        timestamptz last_reset_at
        timestamptz next_reset_at
        boolean is_resetting
    }
```

### 4.2 Ringkasan 10 Tabel

| Tabel | Kolom Kunci & Catatan Penting |
|---|---|
| `restaurants` | `id`, `name`, `description`, `address`, `phone`, `created_at` |
| `categories` | `id`, `restaurant_id` (FK), `name`, `description`, `display_order`, `created_at` |
| `products` | `id`, `restaurant_id` (FK), `category_id` (FK), `name`, `description`, `price` (`NUMERIC(12,2)`), `image_url`, `is_available`, `created_at`, `updated_at` |
| `restaurant_tables` | `id`, `restaurant_id` (FK), `table_number`, `capacity`, `status` (`available` \| `occupied` \| `reserved`) |
| `orders` | `id`, `restaurant_id` (FK), `order_number`, `table_id` (FK nullable), `order_type` (`dine_in` \| `takeaway`), `order_status` (`pending` \| `preparing` \| `ready` \| `completed` \| `cancelled`), `payment_status` (`unpaid` \| `paid` \| `refunded`), `subtotal`, `discount`, `total`, `notes`, `created_at`, `completed_at` (nullable), ditambah dukungan `idempotency_key` (unique) untuk mencegah pesanan ganda |
| `order_items` | `id`, `order_id` (FK), `product_id` (FK), **`product_name` (snapshot)**, **`unit_price` (snapshot)**, `quantity` (>0), `subtotal`, `notes` |
| `payments` | `id`, `order_id` (FK), `payment_method` (`cash` \| `qris` \| `card`), `amount`, `payment_status`, `paid_at` |
| `kitchen_tickets` | `id`, `order_id` (FK), `status` (`new` \| `preparing` \| `ready` \| `cancelled`), `received_at`, `started_at`, `ready_at` |
| `activity_logs` | `id`, `restaurant_id` (FK), `actor_role`, `action`, `entity_type`, `entity_id` (nullable), `description`, `created_at` |
| `demo_state` | `id`, `generation` (`BIGINT`), `last_reset_at`, `next_reset_at`, `is_resetting` |

### 4.3 Integritas & Transisi Status

- **Constraints:** `price >= 0`, `quantity > 0`, `subtotal >= 0`, `discount >= 0`, `total >= 0`, CHECK constraint untuk nilai enum status/metode bayar/tipe pesanan.
- **Indexes:** Indeks pada FK utama, `orders(created_at DESC)`, `orders(order_status)`, `orders(order_number)`, `orders(idempotency_key)`, `kitchen_tickets(status, received_at)`, `products(category_id, is_available)`, `activity_logs(created_at DESC)`.
- **Transisi Status Dapur (Strict):**
  - `new` → `preparing` (`Start Preparing`)
  - `preparing` → `ready` (`Mark as Ready`)
  - `ready` **tidak boleh** kembali ke `new` pada alur normal.
- **Snapshot Harga:** Perubahan `products.name` atau `products.price` tidak pernah mengubah baris `order_items` lama.
- **Audit Trail:** Riwayat transaksi tidak dihapus selama operasional normal (hanya dibersihkan oleh proses reset demo terjadwal).

---

## 5. Logika Backend & PostgreSQL RPC

Seluruh operasi penting yang mengubah beberapa tabel dijalankan via RPC atomik:

| RPC / Service | Fungsi & Validasi Server |
|---|---|
| `create_order_and_checkout(...)` | Validasi `idempotency_key` (jika sudah ada, kembalikan order yang sama); validasi produk tersedia; hitung ulang `subtotal`, `discount`, `total` dari harga DB; validasi meja (`available`) jika `dine_in`; buat `orders`, snapshot `order_items`, `payments` (simulasi), `kitchen_tickets` (`new`), update meja menjadi `occupied`, catat `activity_logs`. |
| `update_kitchen_ticket_status(...)` | Validasi transisi status valid (`new → preparing → ready`), tangani kondisi *concurrent update*, sinkronkan `orders.order_status`, isi `started_at`/`ready_at`, catat `activity_logs`. |
| `complete_or_cancel_order(...)` | Opsional/lengkap sesuai alur penyelesaian pesanan; bebaskan meja bila perlu & catat `activity_logs`. |
| `manage_product(...)` | Tambah/ubah produk, harga, kategori, atau toggle `is_available`; catat `activity_logs` perubahan ketersediaan. |
| `reset_demo_data()` | **Khusus server/Supabase Cron** (bukan publik/client). Advisory lock → tandai `is_resetting = true` → hapus transaksi/ticket/payment/log lama → pulihkan status meja & ketersediaan/harga produk awal → naikkan `demo_state.generation` → perbarui `last_reset_at` & `next_reset_at` → commit (rollback penuh bila gagal). |

### Keamanan & Proteksi Demo Publik

- **RLS aktif** pada seluruh tabel; blokir penulisan langsung dari role anon ke tabel transaksi jika tidak melalui RPC/server.
- **Rate limiting** pada endpoint/aksi publik untuk mencegah spam pesanan.
- **Idempotency key** di sisi client per percobaan checkout + unique constraint di DB untuk mencegah double submit.
- **Tidak ada** `SUPABASE_SERVICE_ROLE_KEY` di bundle browser.
- **Reset terisolasi** hanya untuk eksekusi terjadwal dengan hak akses khusus.

---

## 6. Integrasi Real-time

Menggunakan **Supabase Realtime PostgreSQL Changes**:

| Ruang Kerja | Tabel yang Dipantau | Catatan |
|---|---|---|
| Kasir (`/cashier`) | `orders`, `kitchen_tickets`, `products`, `restaurant_tables` | Update status pesanan, stok/ketersediaan menu, status meja |
| Dapur (`/kitchen`) | `kitchen_tickets`, `orders` | Pesanan masuk baru & perubahan status |
| Pemilik (`/owner`) | `orders`, `payments`, `products`, `activity_logs` | Metrik, grafik, transaksi terbaru, produk, log aktivitas |
| Semua Klien | `demo_state` | Pantau perubahan `generation` akibat auto-reset 6 jam |

**Aturan Implementasi Realtime:**
- Ambil data awal langsung dari database (bukan menunggu event pertama).
- Ambil `order_items` melalui query relasi pesanan saat diperlukan.
- Bersihkan subscription (`removeChannel`) ketika komponen unmount.
- Saat menerima event relevan, lakukan *refetch* terkontrol agar data selalu akurat (cegah notifikasi duplikat untuk `ticket_id` yang sama).
- Sediakan indikator koneksi & strategi *reconnect* saat jaringan terputus.

---

## 7. Mekanisme Auto-Reset Demo (Setiap 6 Jam)

- **Jadwal (WIB):** `00:00`, `06:00`, `12:00`, `18:00`.
- **Eksekusi:** Supabase Cron memanggil fungsi `reset_demo_data()` di server (dengan PostgreSQL advisory lock).
- **Reaksi Klien saat `demo_state.generation` berubah:**
  1. Kosongkan keranjang lokal & state transaksi sementara.
  2. Refetch produk, meja, pesanan, dan dashboard.
  3. Tampilkan notifikasi banner/toast bahwa data demo telah diperbarui.
  4. Pastikan tidak ada data pra-reset yang tersisa di layar atau `localStorage`.

---

## 8. Desain Visual & Responsif (PC, Laptop, Tablet iPad/Tab, + Mobile)

### 8.1 Arah Visual & Design Tokens

- **Gaya:** Profesional, bersih, fungsional, tanpa dekorasi berlebihan (tanpa gradient masif, glassmorphism, atau sudut membulat ekstrem).
- **Palet Utama:** Deep Forest `#183C32`, Forest Green `#245B49`, Warm Ivory `#F8F7F2`, Pure White `#FFFFFF`, Charcoal `#252923`, Muted Gray `#7B817A`, Border Gray `#E7E8E2`.
- **Warna Status:** Success `#24845A`, Warning `#D58B36`, Danger `#C44D4D`, Information `#4779B8`.
- **Tipografi:** `Manrope` untuk judul utama/section, `Inter` untuk isi, form, tabel, dan angka (`tabular-nums` untuk harga, timer, dan metrik agar sejajar).

### 8.2 Strategi Breakpoint & Perangkat Utama

Prioritas kompatibilitas eksplisit: **PC / Desktop, Laptop, dan Tablet (iPad / Android Tab — *portrait* & *landscape*)**, dengan ponsel tetap usable (khususnya `/owner`).

| Tier Perangkat | Lebar Viewport (acuan Tailwind) | Pola Navigasi & Tata Letak Umum |
|---|---|---|
| **Mobile (Ponsel)** | `< 768px` (default) | Single-column, menu navigasi ringkas (drawer/bottom bar), fokus keterbacaan `/owner` |
| **Tablet Portrait** (iPad / Tab vertikal) | `768px – 1023px` (`md`) | Navigasi ringkas / *collapsible sidebar* atau top bar kompak; panel keranjang menjadi *slide-over drawer* / tombol sticky di bawah agar katalog tetap lega |
| **Tablet Landscape & Laptop** | `1024px – 1439px` (`lg` / `xl`) | Sidebar terstruktur (bisa *compact* di `1024px`), layout *split-view* aktif untuk Kasir & 3 kolom KDS yang pas tanpa *horizontal scroll* |
| **PC / Desktop** | `≥ 1440px` (`2xl`) | Ruang kerja penuh dengan lebar konten terkelola, grid katalog lebih rapat, panel keranjang tetap terlihat di kanan, grafik & tabel Pemilik berdampingan |

### 8.3 Adaptasi Per Ruang Kerja (PC / Laptop / Tablet)

- **`/` (Pilih Ruang Kerja):**
  - PC/Laptop: 3 kartu sejajar horizontal dengan kontras jelas & identitas `Rasa & Co. Kitchen`.
  - Tablet portrait: grid 2–3 kolom proporsional atau vertikal rapi dengan area ketuk besar.
- **`/cashier` (Kasir):**
  - PC & Laptop & Tablet *landscape*: **Split-view** (katalog produk kiri ±65–70% dengan 3–4 kolom produk, keranjang tetap terlihat di kanan ±30–35%).
  - Tablet *portrait*: Katalog full-width (2–3 kolom) + *sticky bottom summary bar* yang membuka **drawer keranjang/checkout**.
  - Tombol kategori & item cepat diketuk pada layar sentuh iPad/Tab; pencarian & pilih meja selalu mudah dijangkau.
  - Struk digital dilengkapi `@media print` bersih agar rapi saat dicetak dari browser.
- **`/kitchen` (Dapur / KDS):**
  - PC, Laptop & Tablet *landscape*: **3 kolom sejajar** (`New` | `Preparing` | `Ready`) mengisi tinggi layar (`100dvh`) dengan scroll internal per kolom agar tidak perlu scroll seluruh halaman.
  - Tablet *portrait*: Tab filter status (`New`, `Preparing`, `Ready`) atau tumpukan rapi agar kartu tiket tetap besar dan terbaca dari jarak jauh.
  - Nomor pesanan & tombol aksi (`Start Preparing`, `Mark as Ready`) berukuran besar dan kontras tinggi.
- **`/owner` (Pemilik):**
  - PC & Laptop: Ringkasan KPI kompak dalam 1 baris terpadu, grafik penjualan 2 kolom, tabel produk/transaksi penuh & bersih.
  - Tablet *portrait* / *landscape*: Grid KPI 2×2, grafik bertumpuk proporsional, tabel dengan *horizontal scroll container* terisolasi (`overflow-x-auto`) agar halaman utama tidak meluber.

### 8.4 Ergonomi Sentuh & Kompatibilitas Browser Tablet

- **Touch target minimum:** `44×44px` untuk semua tombol, tab kategori, +/- jumlah item, pilih meja, dan aksi KDS.
- **Tanpa hover-only:** Semua aksi penting (edit, hapus, ubah ketersediaan, lihat detail) selalu terlihat atau dapat diakses lewat tap/klik.
- **Viewport stabil:** Gunakan `min-h-dvh` / `h-dvh` (bukan hanya `100vh`) dan `safe-area-inset` agar pas di Safari iPadOS & Chrome Android Tab.
- **Pencegahan zoom tidak sengaja:** Ukuran font input minimal `16px` pada layar sentuh agar browser iPad/tablet tidak auto-zoom saat mengetik catatan atau pencarian.
- **Kualitas layout:** Hindari horizontal overflow halaman utama (`overflow-x-hidden` tidak boleh dipakai untuk menutupi layout rusak).

---

## 9. Penanganan Kesalahan & Konsistensi Data

Setiap layar yang memuat atau mengubah data wajib menangani state:
- **Loading state** (skeleton/spinner halus)
- **Empty state** (pesan jelas bila belum ada transaksi/filter kosong)
- **Error state** (pesan ramah pengguna + opsi coba lagi, tanpa bocor detail internal)
- **Disabled / Pending state** (cegah double-click saat checkout/update status)
- **Offline / Realtime disconnect banner** (info jelas saat koneksi terputus & status reconnect)
