# RINGKASAN PROYEK — SITEWORTHY RESTAURANT POS

**Proyek:** Demo POS Restoran Siteworthy  
**Jenis Produk:** Sistem Kasir Berbasis Web (Point of Sale)  
**Versi:** 1.0  
**Status:** Perencanaan Pengembangan  
**Merek:** Siteworthy

---

# 1. GAMBARAN UMUM PROYEK

## 1.1 Latar Belakang

Siteworthy akan mengembangkan sebuah sistem kasir berbasis web (Point of Sale/POS) sebagai salah satu produk sekaligus portofolio demonstrasi untuk bisnis restoran.

Produk ini dirancang untuk menunjukkan bagaimana sebuah restoran dapat mengelola operasional transaksi dan dapur melalui satu sistem yang saling terhubung.

Sistem memiliki tiga antarmuka utama:

1. **Kasir (Cashier)** — mengelola pesanan dan pembayaran.
2. **Dapur (Kitchen)** — menerima dan memproses pesanan.
3. **Pemilik (Owner)** — memantau operasional dan kinerja restoran.

Ketiga antarmuka menggunakan satu database yang sama dan terhubung secara real-time.

## 1.2 Tujuan Utama

- Mendemonstrasikan kemampuan Siteworthy dalam mengembangkan sistem operasional bisnis.
- Menunjukkan integrasi antara kasir, dapur, dan pemilik restoran.
- Memberikan pengalaman mencoba POS secara langsung tanpa proses registrasi.
- Menampilkan sistem dengan logika bisnis dan alur kerja yang realistis.
- Menjadi fondasi awal untuk pengembangan POS yang dapat disesuaikan bagi restoran klien Siteworthy.

## 1.3 Konsep Demo

Sistem menggunakan satu restoran fiktif dengan data simulasi.

Pengunjung dapat memilih salah satu dari tiga ruang kerja:

- Ruang Kerja Kasir (Cashier Workspace)
- Ruang Kerja Dapur (Kitchen Workspace)
- Ruang Kerja Pemilik (Owner Workspace)

Pengunjung tidak perlu melakukan login atau registrasi.

Semua pengunjung menggunakan satu database demo bersama. Perubahan yang dilakukan pada satu ruang kerja akan terlihat pada ruang kerja lainnya secara real-time.

**Penting:** Sistem ini merupakan purwarupa demonstrasi, bukan sistem POS produksi yang siap menangani transaksi bisnis sungguhan.

---

# 2. TEKNOLOGI YANG DIGUNAKAN

| Komponen | Teknologi |
|---|---|
| Kerangka Kerja Frontend | Next.js |
| Bahasa Pemrograman | TypeScript |
| Pengaturan Tampilan | Tailwind CSS |
| Komponen Antarmuka | Custom Components |
| Ikon | Lucide |
| Database | Supabase PostgreSQL |
| Logika Backend | Next.js Server + PostgreSQL RPC |
| Pembaruan Real-time | Supabase Realtime |
| Grafik | Recharts |
| Deployment | Platform hosting yang mendukung Next.js dan penggunaan komersial |
| Pengelolaan Versi | Git + GitHub |

## 2.1 Prinsip Arsitektur

- Gunakan satu database PostgreSQL bersama.
- Hindari penggunaan database terpisah untuk setiap ruang kerja.
- Pisahkan komponen frontend, logika bisnis, dan operasi database.
- Gunakan validasi di sisi server untuk operasi penting.
- Gunakan PostgreSQL functions/RPC untuk operasi yang membutuhkan transaksi atomik.
- Gunakan Supabase Realtime untuk menyinkronkan perubahan data.
- Jangan pernah menyimpan Supabase service role key di frontend.
- Gunakan environment variables untuk konfigurasi yang bersifat sensitif.

## 2.2 Gambaran Arsitektur Tingkat Tinggi

```text
                  SITEWORTHY POS
                       |
                   Next.js App
                       |
            +-----------+-----------+
            |           |           |
         Cashier      Kitchen      Owner
            |           |           |
            +-----------+-----------+
                       |
                Backend Services
                       |
               PostgreSQL RPC
                       |
               Supabase Database
                       |
                Supabase Realtime
                       |
            Synchronize All Workspaces
```

---

# 3. RUANG KERJA PENGGUNA

## 3.1 Halaman Pemilihan Ruang Kerja

**Route:** `/`

Halaman pertama yang muncul ketika pengunjung membuka demo.

Tampilkan tiga pilihan ruang kerja:

### Kasir (Cashier)

Deskripsi: Mengelola pesanan pelanggan dan pembayaran.

### Dapur (Kitchen)

Deskripsi: Menerima dan mengelola pesanan makanan yang masuk.

### Pemilik (Owner)

Deskripsi: Memantau kinerja dan operasional restoran.

**Persyaratan:**

- Tidak membutuhkan username dan password.
- Setiap pilihan mengarahkan pengguna ke ruang kerja masing-masing.
- Sediakan tombol untuk berpindah ruang kerja.
- Simpan pilihan ruang kerja yang sedang digunakan agar navigasi lebih nyaman.
- Tampilkan identitas restoran demo.
- Tampilkan informasi bahwa sistem merupakan demo interaktif.

**Penting:** Pemilihan peran hanya digunakan untuk menyimulasikan pengalaman pengguna, bukan sebagai sistem autentikasi yang aman. Sistem produksi nantinya harus menggunakan autentikasi dan otorisasi di sisi server yang sesungguhnya.

---

# 4. RUANG KERJA KASIR

**Route:** `/cashier`

## 4.1 Tujuan

Ruang kerja kasir digunakan untuk mengelola transaksi restoran, mulai dari pemilihan menu hingga pembayaran.

Antarmuka harus mengutamakan kecepatan, kemudahan penggunaan, dan keterbacaan.

## 4.2 Fitur Utama

### A. Katalog Produk

Menampilkan seluruh produk yang tersedia.

**Persyaratan:**

- Gambar produk.
- Nama produk.
- Harga.
- Kategori.
- Status ketersediaan.
- Fitur pencarian produk.
- Filter berdasarkan kategori.
- Produk yang tidak tersedia tidak dapat ditambahkan ke keranjang.

### B. Jenis Pesanan

Pengguna dapat memilih:

- Makan di tempat (Dine-in).
- Dibawa pulang (Takeaway).

Untuk pesanan makan di tempat, kasir harus memilih meja yang tersedia.

### C. Pemilihan Meja

Tampilkan daftar meja restoran.

Status meja:

- `Available`
- `Occupied`
- `Reserved`

Kasir dapat memilih meja yang tersedia untuk pesanan makan di tempat.

### D. Keranjang Pesanan

Fitur yang harus tersedia:

- Menambahkan produk.
- Menghapus produk.
- Menambah jumlah produk.
- Mengurangi jumlah produk.
- Menambahkan catatan pada produk.
- Menampilkan harga satuan.
- Menampilkan subtotal.
- Menampilkan diskon.
- Menampilkan total pembayaran.

Pastikan perubahan pada keranjang tidak langsung mengubah database sebelum pesanan dikonfirmasi.

### E. Pembayaran

Tampilkan ringkasan pesanan sebelum transaksi dibuat.

Metode pembayaran:

- Tunai (Cash).
- QRIS.
- Kartu (Card).

Semua pembayaran hanya berupa simulasi.

Setelah proses pembayaran berhasil:

1. Pesanan disimpan ke database.
2. Detail produk pesanan disimpan sebagai snapshot transaksi.
3. Kitchen ticket dibuat.
4. Data pembayaran dibuat sesuai simulasi pembayaran.
5. Aktivitas dicatat ke dalam activity log.
6. Dapur dan pemilik menerima perubahan melalui Realtime.

### F. Struk Pembayaran

Tampilkan struk digital setelah transaksi selesai.

Informasi yang ditampilkan:

- Nama restoran.
- Nomor pesanan.
- Tanggal dan waktu.
- Jenis pesanan.
- Nomor meja jika makan di tempat.
- Daftar produk yang dipesan.
- Jumlah produk.
- Harga satuan.
- Subtotal.
- Diskon.
- Total pembayaran.
- Metode pembayaran.
- Status pembayaran.

Sediakan fitur cetak menggunakan fungsi print pada browser.

### G. Riwayat Pesanan

Kasir dapat melihat daftar transaksi yang pernah dibuat.

Informasi yang ditampilkan:

- Nomor pesanan.
- Waktu transaksi.
- Jenis pesanan.
- Total pembayaran.
- Status pembayaran.
- Status dapur/pesanan.

### H. Status Pesanan Langsung

Kasir harus dapat melihat perubahan status pesanan secara real-time.

Status pesanan:

- `Pending`
- `Preparing`
- `Ready`
- `Completed`
- `Cancelled`

---

# 5. RUANG KERJA DAPUR

**Route:** `/kitchen`

## 5.1 Tujuan

Ruang kerja dapur merupakan Kitchen Display System (KDS) yang digunakan untuk mengelola pesanan masuk dari kasir.

Antarmuka harus mengutamakan keterbacaan dari jarak tertentu, respons cepat, dan informasi pesanan yang jelas.

## 5.2 Fitur Utama

### A. Pesanan Masuk

Menampilkan pesanan baru secara real-time.

Informasi yang ditampilkan:

- Nomor pesanan.
- Nomor meja.
- Jenis pesanan.
- Waktu pesanan dibuat.
- Daftar produk yang dipesan.
- Jumlah produk.
- Instruksi atau catatan khusus.

### B. Pengelolaan Status Pesanan

Dapur memiliki tiga status utama:

1. `New`
2. `Preparing`
3. `Ready`

Tindakan yang tersedia:

- `Start Preparing`
- `Mark as Ready`

Pesanan yang sudah berstatus `Ready` tidak boleh kembali ke `New` melalui alur kerja normal.

### C. Pengelompokan Pesanan

Tampilkan pesanan berdasarkan statusnya.

Gunakan tata letak yang mudah dipindai dengan cepat.

Contoh:

```text
NEW          PREPARING       READY

ORD-001      ORD-002         ORD-003
Table 05     Table 02        Table 08

2 Chicken    1 Beef Rice     2 Iced Tea
2 Iced Tea   1 Lemon Tea
```

### D. Notifikasi Pesanan

Ketika ada pesanan baru:

- Tampilkan notifikasi visual.
- Perbarui daftar pesanan secara otomatis.
- Berikan penanda untuk pesanan baru.
- Hindari notifikasi berulang untuk kejadian yang sama.

Notifikasi suara bersifat opsional.

### E. Penghitung Waktu Pesanan

Tampilkan durasi sejak pesanan diterima oleh dapur.

Penghitung waktu hanya digunakan untuk membantu memantau waktu pemrosesan, bukan untuk mengubah status secara otomatis.

---

# 6. RUANG KERJA PEMILIK

**Route:** `/owner`

## 6.1 Tujuan

Ruang kerja pemilik digunakan untuk memantau aktivitas operasional dan kinerja restoran.

Antarmuka harus menampilkan informasi bisnis secara ringkas dan mudah dipahami.

## 6.2 Fitur Utama

### A. Ringkasan Dashboard

Tampilkan:

- Pendapatan hari ini.
- Total pesanan.
- Rata-rata nilai pesanan.
- Produk terlaris.

Setiap metrik harus berasal dari data database, bukan angka statis.

### B. Analisis Penjualan

Tampilkan grafik:

- Pendapatan harian.
- Tren jumlah pesanan.
- Penjualan berdasarkan metode pembayaran.

Sediakan filter periode:

- Hari ini.
- 7 hari terakhir.
- 30 hari terakhir.

Gunakan data transaksi yang benar-benar tersimpan di database demo.

### C. Produk Terlaris

Tampilkan daftar produk berdasarkan jumlah penjualan.

Informasi yang ditampilkan:

- Nama produk.
- Jumlah terjual.
- Total penjualan.

### D. Transaksi Terbaru

Tampilkan transaksi terbaru.

Informasi yang ditampilkan:

- Nomor pesanan.
- Waktu transaksi.
- Jenis pesanan.
- Total pembayaran.
- Status pembayaran.
- Status pesanan.

### E. Pengelolaan Produk

Pemilik dapat:

- Melihat daftar produk.
- Menambahkan produk.
- Mengubah informasi produk.
- Mengubah harga produk.
- Mengubah kategori produk.
- Mengubah status ketersediaan produk.

Perubahan ketersediaan produk harus langsung tercermin pada ruang kerja kasir.

### F. Ringkasan Meja

Pemilik dapat melihat status seluruh meja restoran.

### G. Riwayat Aktivitas

Tampilkan riwayat aktivitas operasional.

Contoh:

- Pesanan baru dibuat.
- Pembayaran berhasil.
- Dapur mulai menyiapkan pesanan.
- Pesanan ditandai siap.
- Ketersediaan produk diubah.

---

# 7. PERANCANGAN DATABASE

Gunakan PostgreSQL melalui Supabase.

Seluruh tabel utama harus menggunakan UUID sebagai primary key.

## 7.1 Tabel yang Dibutuhkan

### 1. `restaurants`

Menyimpan informasi restoran demo.

Kolom:

- `id`: UUID
- `name`: TEXT
- `description`: TEXT
- `address`: TEXT
- `phone`: TEXT
- `created_at`: TIMESTAMPTZ

### 2. `categories`

Menyimpan kategori produk.

Kolom:

- `id`: UUID
- `restaurant_id`: UUID
- `name`: TEXT
- `description`: TEXT
- `display_order`: INTEGER
- `created_at`: TIMESTAMPTZ

### 3. `products`

Menyimpan informasi produk restoran.

Kolom:

- `id`: UUID
- `restaurant_id`: UUID
- `category_id`: UUID
- `name`: TEXT
- `description`: TEXT
- `price`: NUMERIC(12,2)
- `image_url`: TEXT
- `is_available`: BOOLEAN
- `created_at`: TIMESTAMPTZ
- `updated_at`: TIMESTAMPTZ

### 4. `restaurant_tables`

Menyimpan informasi meja restoran.

Kolom:

- `id`: UUID
- `restaurant_id`: UUID
- `table_number`: TEXT
- `capacity`: INTEGER
- `status`: TEXT

Status:

- `available`
- `occupied`
- `reserved`

### 5. `orders`

Menyimpan informasi transaksi pesanan.

Kolom:

- `id`: UUID
- `restaurant_id`: UUID
- `order_number`: TEXT
- `table_id`: UUID, nullable
- `order_type`: TEXT
- `order_status`: TEXT
- `payment_status`: TEXT
- `subtotal`: NUMERIC(12,2)
- `discount`: NUMERIC(12,2)
- `total`: NUMERIC(12,2)
- `notes`: TEXT
- `created_at`: TIMESTAMPTZ
- `completed_at`: TIMESTAMPTZ, nullable

Jenis pesanan:

- `dine_in`
- `takeaway`

Status pesanan:

- `pending`
- `preparing`
- `ready`
- `completed`
- `cancelled`

Status pembayaran:

- `unpaid`
- `paid`
- `refunded`

### 6. `order_items`

Menyimpan detail produk dalam setiap pesanan.

Kolom:

- `id`: UUID
- `order_id`: UUID
- `product_id`: UUID
- `product_name`: TEXT
- `unit_price`: NUMERIC(12,2)
- `quantity`: INTEGER
- `subtotal`: NUMERIC(12,2)
- `notes`: TEXT

Nama produk dan harga satuan harus disimpan sebagai snapshot transaksi. Dengan demikian, perubahan nama atau harga produk di kemudian hari tidak mengubah riwayat transaksi sebelumnya.

### 7. `payments`

Menyimpan informasi pembayaran.

Kolom:

- `id`: UUID
- `order_id`: UUID
- `payment_method`: TEXT
- `amount`: NUMERIC(12,2)
- `payment_status`: TEXT
- `paid_at`: TIMESTAMPTZ, nullable

Metode pembayaran:

- `cash`
- `qris`
- `card`

### 8. `kitchen_tickets`

Menyimpan informasi pesanan yang harus diproses dapur.

Kolom:

- `id`: UUID
- `order_id`: UUID
- `status`: TEXT
- `received_at`: TIMESTAMPTZ
- `started_at`: TIMESTAMPTZ, nullable
- `ready_at`: TIMESTAMPTZ, nullable

Status dapur:

- `new`
- `preparing`
- `ready`
- `cancelled`

### 9. `activity_logs`

Menyimpan riwayat aktivitas pengguna dalam sistem.

Kolom:

- `id`: UUID
- `restaurant_id`: UUID
- `actor_role`: TEXT
- `action`: TEXT
- `entity_type`: TEXT
- `entity_id`: UUID, nullable
- `description`: TEXT
- `created_at`: TIMESTAMPTZ

### 10. `demo_state`

Menyimpan informasi kondisi dan siklus reset database demo.

Kolom:

- `id`: UUID
- `generation`: BIGINT
- `last_reset_at`: TIMESTAMPTZ
- `next_reset_at`: TIMESTAMPTZ
- `is_resetting`: BOOLEAN

## 7.2 Relasi Antar-Tabel

```text
restaurants
  ├── categories
  │     └── products
  │
  ├── restaurant_tables
  │
  ├── orders
  │     ├── order_items
  │     ├── payments
  │     └── kitchen_tickets
  │
  └── activity_logs

demo_state
```

## 7.3 Aturan Database

- Gunakan foreign keys untuk menjaga hubungan antar-tabel.
- Gunakan indeks yang sesuai untuk mempercepat pencarian data.
- Gunakan constraints untuk membatasi jumlah produk dan nilai transaksi.
- Gunakan format timestamp secara konsisten.
- Simpan snapshot harga pada setiap transaksi.
- Jangan izinkan perpindahan status pesanan yang tidak valid.
- Cegah pembuatan pesanan ganda menggunakan idempotency keys.
- Gunakan database transactions untuk operasi yang melibatkan beberapa tabel.
- Hindari menghapus riwayat transaksi selama operasional normal.

---

# 8. INTEGRASI REAL-TIME

Gunakan Supabase Realtime PostgreSQL Changes.

## 8.1 Pembagian Langganan Data

| Ruang Kerja | Tabel yang Dipantau |
|---|---|
| Kasir | orders, kitchen_tickets, products, restaurant_tables |
| Dapur | kitchen_tickets, orders |
| Pemilik | orders, payments, products, activity_logs |

Data `order_items` harus diambil melalui query relasi pesanan ketika diperlukan.

## 8.2 Alur Kerja yang Diharapkan

Contoh skenario:

1. Kasir membuat pesanan baru.
2. Pesanan disimpan ke database.
3. Dapur menerima pesanan baru secara otomatis.
4. Dapur mengubah status menjadi `Preparing`.
5. Kasir dan pemilik melihat perubahan status tersebut.
6. Dapur mengubah status menjadi `Ready`.
7. Kasir melihat bahwa pesanan sudah siap.
8. Pemilik melihat perubahan data operasional.

Pengguna tidak perlu memuat ulang halaman browser secara manual.

## 8.3 Panduan Implementasi Realtime

- Ambil data awal langsung dari database.
- Berlangganan hanya pada tabel yang relevan.
- Hentikan langganan ketika komponen dilepas atau tidak lagi digunakan.
- Ambil ulang data terkait setelah menerima perubahan database yang relevan.
- Tangani koneksi ulang dan gangguan jaringan.
- Jangan menjadikan Realtime sebagai satu-satunya sumber kebenaran data.

---

# 9. PENGATURAN ULANG DEMO OTOMATIS

## 9.1 Strategi Reset

Gunakan satu database demo bersama untuk seluruh pengunjung.

**Interval reset otomatis:** Setiap 6 jam.

Contoh jadwal (WIB):

- 00:00
- 06:00
- 12:00
- 18:00

Reset harus dijalankan di sisi server menggunakan Supabase Cron dan PostgreSQL reset function.

Jangan pernah menjalankan reset database secara langsung dari browser.

## 9.2 Alur Kerja Reset

1. Mengambil PostgreSQL advisory lock.
2. Menandai demo sedang dalam proses reset.
3. Menghapus transaksi demo lama.
4. Menghapus data terkait, termasuk order items, payments, dan kitchen tickets.
5. Mengembalikan status meja restoran ke kondisi awal.
6. Mengembalikan ketersediaan dan harga produk ke kondisi awal.
7. Menghapus riwayat aktivitas lama.
8. Menambah nilai `demo_state.generation`.
9. Memperbarui `last_reset_at` dan `next_reset_at`.
10. Melakukan commit transaction.

Seluruh operasi harus berjalan secara atomik.

Jika proses reset gagal, transaksi harus dibatalkan melalui rollback.

## 9.3 Pemantauan Generation

Setiap klien harus memantau perubahan pada `demo_state.generation`.

Ketika nilai generation berubah:

- Kosongkan keranjang.
- Hapus kondisi pesanan sementara.
- Ambil ulang data produk.
- Ambil ulang data meja.
- Ambil ulang data pesanan.
- Ambil ulang data dashboard.
- Tampilkan notifikasi bahwa data demo telah diperbarui.

Aplikasi tidak boleh terus menampilkan data lama setelah proses reset selesai.

## 9.4 Hal Penting Terkait Reset

Jangan mengatur ulang database setiap kali pengunjung baru membuka aplikasi.

Semua pengunjung menggunakan kumpulan data yang sama, sehingga reset harus mengikuti jadwal yang sudah ditentukan.

Hindari mekanisme reset seperti ini pada sistem produksi yang sedang digunakan untuk operasional bisnis. Mekanisme ini hanya ditujukan untuk lingkungan demo publik.

---

# 10. KEAMANAN DAN PERLINDUNGAN DATA DEMO

Meskipun demo tidak membutuhkan login, operasi database tetap harus dikendalikan.

**Persyaratan:**

- Jangan pernah mengekspos kredensial service role di kode sisi klien.
- Gunakan Row Level Security (RLS).
- Batasi akses penulisan langsung ke database.
- Validasi operasi di sisi server.
- Validasi harga produk dan total transaksi di backend.
- Gunakan rate limiting untuk operasi publik.
- Cegah permintaan ganda.
- Batasi proses reset database hanya untuk eksekusi terjadwal dengan hak akses khusus.
- Jangan menyimpan informasi pelanggan sungguhan.
- Jangan mengintegrasikan payment gateway sungguhan.

Karena demo tidak memiliki autentikasi, pemilihan peran tidak boleh dianggap sebagai sistem otorisasi yang sesungguhnya.

Gunakan backend sebagai batas pengendalian operasi, dengan validasi ketat dan rate limiting. Perlu dipahami bahwa demo anonim yang dapat diakses publik tidak bisa memberikan jaminan keamanan yang sama seperti sistem POS produksi dengan autentikasi.

---

# 11. ARAH DESAIN UI/UX DAN VISUAL

## 11.1 Filosofi Desain

Desain harus terlihat seperti produk komersial pengelolaan restoran yang benar-benar digunakan oleh bisnis.

Hindari tampilan dashboard generik yang terlihat seperti hasil desain AI secara otomatis.

Arah visual yang diinginkan:

- Profesional.
- Modern.
- Fungsional.
- Bersih.
- Dapat dipercaya.
- Berorientasi pada kebutuhan operasional.
- Mudah dipindai dan dipahami dengan cepat.

Antarmuka harus mengutamakan kemudahan penggunaan dibandingkan dekorasi.

## 11.2 Referensi Visual

Gunakan prinsip desain yang umum ditemukan pada produk POS restoran dan SaaS yang sudah matang.

Referensi desain:

- Toast POS: alur kerja yang berorientasi pada restoran.
- Square POS: antarmuka transaksi yang praktis.
- Linear: jarak antarelemen dan hierarki visual yang bersih.
- Shopify Admin: antarmuka pengelolaan yang terstruktur.

Referensi tersebut hanya digunakan sebagai acuan kualitas desain dan pola interaksi, bukan sebagai templat untuk disalin.

## 11.3 Palet Warna

Gunakan palet warna yang terbatas dan konsisten.

### Warna Utama

| Warna | Hex | Penggunaan |
|---|---|---|
| Deep Forest | #183C32 | Warna utama merek |
| Forest Green | #245B49 | Elemen interaktif utama |
| Warm Ivory | #F8F7F2 | Latar belakang utama |
| Pure White | #FFFFFF | Kartu dan permukaan antarmuka |
| Charcoal | #252923 | Teks utama |
| Muted Gray | #7B817A | Teks sekunder |
| Border Gray | #E7E8E2 | Garis pemisah dan batas elemen |

### Warna Berdasarkan Status

| Warna | Hex | Penggunaan |
|---|---|---|
| Success | #24845A | Selesai, dibayar, siap |
| Warning | #D58B36 | Menunggu, membutuhkan perhatian |
| Danger | #C44D4D | Dibatalkan, terjadi kesalahan |
| Information | #4779B8 | Informasi atau status umum |

Jangan menggunakan semua warna secara berlebihan.

Warna berdasarkan status harus digunakan untuk menyampaikan kondisi yang benar-benar bermakna.

## 11.4 Tipografi

Jenis huruf yang disarankan:

- Inter.
- Manrope.

Penggunaan:

- Manrope untuk judul utama atau bagian yang perlu ditonjolkan.
- Inter untuk teks isi, formulir, tabel, dan informasi angka.

Tipografi harus sederhana dan mudah dibaca.

Hindari judul yang terlalu besar dan penggunaan variasi ketebalan huruf secara berlebihan.

## 11.5 Prinsip Tata Letak

Gunakan:

- Jarak antarelemen yang konsisten.
- Hierarki visual yang jelas.
- Navigasi samping yang terstruktur.
- Tabel data yang praktis.
- Penggunaan kartu secara terukur.
- Hierarki tombol yang jelas.
- Gaya input yang konsisten.
- Garis batas yang halus.
- Bayangan yang minimal.
- Ruang kosong yang cukup.

Hindari:

- Kartu dengan sudut terlalu membulat secara berlebihan.
- Latar belakang gradasi di hampir semua bagian.
- Glassmorphism.
- Bentuk dekoratif acak.
- Animasi yang berlebihan.
- Statistik dashboard yang terlalu besar.
- Elemen mengambang yang tidak diperlukan.
- Penggunaan ikon secara berlebihan.
- Tata letak dashboard generik khas desain AI.
- Jarak dan tipografi yang tidak konsisten.

## 11.6 Arah Desain Setiap Ruang Kerja

### Kasir

Arah desain:

- Berorientasi pada transaksi.
- Katalog produk menjadi konten utama.
- Keranjang pesanan mudah terlihat.
- Navigasi kategori yang cepat.
- Area interaktif berukuran cukup besar dan mudah digunakan.
- Ringkasan pembayaran yang jelas.

Antarmuka harus terasa seperti terminal kasir sungguhan.

### Dapur

Arah desain:

- Keterbacaan tinggi.
- Informasi padat tanpa terlihat berantakan.
- Nomor pesanan berukuran besar.
- Pemisahan status yang jelas.
- Kontras yang kuat.
- Navigasi seminimal mungkin.

Staf dapur harus dapat memahami pesanan dengan cepat tanpa interaksi yang tidak diperlukan.

### Pemilik

Arah desain:

- Dashboard pengelolaan bisnis yang profesional.
- Metrik yang ringkas.
- Grafik penjualan yang jelas.
- Tabel data yang praktis.
- Navigasi terstruktur.
- Hierarki informasi yang bermakna.

Hindari membuat setiap metrik menjadi kartu besar yang terpisah.

---

# 12. DESAIN RESPONSIF

Aplikasi harus mendukung:

- Desktop.
- Laptop.
- Tablet.
- Ponsel.

Perangkat yang disarankan:

| Ruang Kerja | Perangkat Utama |
|---|---|
| Kasir | Tablet / Desktop |
| Dapur | Tablet / Desktop |
| Pemilik | Desktop / Tablet |

Tampilan ponsel harus tetap dapat digunakan, terutama untuk pemilik yang ingin memantau operasional.

Jangan hanya memperkecil tata letak desktop. Sesuaikan navigasi, tabel, dan pola interaksi dengan ukuran layar yang lebih kecil.

---

# 13. DATA DEMO

Gunakan data restoran fiktif yang terlihat realistis.

Konsep restoran yang disarankan:

**Rasa & Co. Kitchen**

Restoran kasual modern yang menyajikan makanan rumahan khas Indonesia dan berbagai minuman.

Kategori menu yang disarankan:

- Rice Bowls.
- Hidangan Utama (Main Course).
- Makanan Ringan (Snacks).
- Hidangan Penutup (Desserts).
- Kopi (Coffee).
- Minuman Non-Kopi (Non-Coffee Drinks).

Isi database dengan:

- Sekitar 20–30 produk.
- 5–6 kategori produk.
- 8–12 meja restoran.
- Harga realistis dalam Rupiah.
- Gambar produk.
- Deskripsi produk.
- Status ketersediaan awal produk.

Seluruh gambar produk harus memiliki kualitas visual yang konsisten dan rasio aspek yang sesuai.

Gunakan data transaksi fiktif jika diperlukan.

---

# 14. PENANGANAN KESALAHAN DAN KONSISTENSI DATA

Aplikasi harus mampu menangani:

- Kegagalan koneksi database.
- Terputusnya koneksi Realtime.
- Kegagalan pembuatan pesanan.
- Permintaan checkout ganda.
- Jumlah pembayaran yang tidak valid.
- Perubahan status dapur secara bersamaan.
- Perubahan ketersediaan produk.
- Kegagalan proses reset.

**Aturan penting:**

1. Jangan menganggap transaksi berhasil sebelum backend mengonfirmasinya.
2. Jangan hanya menghitung total transaksi di frontend sebagai sumber nilai yang sah.
3. Jangan biarkan harga produk saat ini menimpa harga transaksi historis.
4. Jangan membuat pesanan ganda akibat permintaan yang dikirim berulang kali.
5. Jangan mengizinkan perpindahan status yang tidak valid.
6. Jangan mengabaikan kesalahan database tanpa pemberitahuan.
7. Selalu tampilkan kondisi loading, keberhasilan, dan kesalahan yang sesuai.

---

# 15. TAHAPAN PENGEMBANGAN

Pengembangan harus dilakukan secara bertahap.

## Tahap 1 — Fondasi

- Inisialisasi proyek Next.js.
- Konfigurasi TypeScript.
- Konfigurasi Tailwind CSS.
- Konfigurasi Supabase.
- Membuat database migrations.
- Membuat data awal melalui seed.
- Mengimplementasikan halaman pemilihan peran.
- Mengimplementasikan navigasi antarruang kerja.

## Tahap 2 — Logika Backend

- Layanan pengelolaan produk.
- RPC untuk membuat pesanan.
- RPC untuk memproses pembayaran.
- RPC untuk memperbarui status dapur.
- Operasi pengelolaan produk.
- Pencatatan aktivitas.
- Penanganan idempotency.

## Tahap 3 — Ruang Kerja Kasir

- Katalog produk.
- Pencarian dan penyaringan produk.
- Pemilihan meja.
- Keranjang pesanan.
- Checkout.
- Simulasi pembayaran.
- Struk pembayaran.
- Riwayat pesanan.

## Tahap 4 — Ruang Kerja Dapur

- Pesanan masuk.
- Langganan Realtime.
- Pengelompokan pesanan.
- Pengelolaan status.
- Penghitung waktu pesanan.
- Notifikasi.

## Tahap 5 — Ruang Kerja Pemilik

- Ringkasan dashboard.
- Analisis penjualan.
- Riwayat transaksi.
- Pengelolaan produk.
- Ringkasan meja.
- Riwayat aktivitas.

## Tahap 6 — Reset Otomatis

- Membuat reset function.
- Mengatur Supabase Cron.
- Mengimplementasikan pemantauan generation.
- Mengimplementasikan perilaku penyegaran frontend.
- Menguji reset terjadwal.

## Tahap 7 — Pengujian dan Deployment

- Menguji seluruh ruang kerja.
- Menguji sinkronisasi real-time.
- Menguji beberapa browser.
- Menguji operasi yang berjalan bersamaan.
- Menguji kesalahan database.
- Menguji perilaku reset.
- Menguji tata letak responsif.
- Melakukan deployment aplikasi.

---

# 16. PERSYARATAN PENGUJIAN

Skenario berikut harus berjalan dengan baik sebelum demo dianggap selesai.

### Skenario A — Transaksi Dasar

1. Buka ruang kerja Kasir.
2. Pilih jenis pesanan makan di tempat.
3. Pilih meja.
4. Tambahkan produk.
5. Lakukan checkout.
6. Pastikan pesanan muncul pada ruang kerja Dapur dan Pemilik.

### Skenario B — Alur Kerja Dapur

1. Buka ruang kerja Dapur.
2. Terima pesanan baru.
3. Mulai proses persiapan.
4. Tandai pesanan sebagai siap.
5. Pastikan Kasir dan Pemilik menerima pembaruan.

### Skenario C — Ketersediaan Produk

1. Buka ruang kerja Pemilik.
2. Ubah salah satu produk menjadi tidak tersedia.
3. Buka ruang kerja Kasir.
4. Pastikan produk tersebut tidak lagi dapat dipesan.

### Skenario D — Sinkronisasi Beberapa Browser

Buka tiga tab browser:

- Kasir.
- Dapur.
- Pemilik.

Lakukan transaksi dari ruang kerja Kasir dan pastikan dua ruang kerja lainnya diperbarui tanpa perlu memuat ulang halaman secara manual.

### Skenario E — Reset Otomatis

1. Buat beberapa transaksi demo.
2. Ubah ketersediaan produk.
3. Ubah status meja.
4. Jalankan reset dalam lingkungan pengujian yang terkontrol.
5. Pastikan data awal berhasil dipulihkan.
6. Pastikan seluruh klien yang terhubung mendeteksi generation baru.
7. Pastikan tidak ada keranjang atau kondisi transaksi lama yang masih tersimpan.

### Skenario F — Penanganan Kesalahan

Uji kondisi berikut:

- Koneksi database terputus.
- Permintaan dikirim berulang kali.
- Operasi tidak valid.

---

# 17. PANDUAN PENGEMBANGAN

Panduan berikut harus dipatuhi selama pengerjaan proyek.

## 17.1 Kualitas Kode

- Gunakan TypeScript secara konsisten.
- Hindari penggunaan `any` yang tidak diperlukan.
- Gunakan komponen yang dapat digunakan kembali jika memang sesuai.
- Pisahkan logika bisnis dari antarmuka.
- Pastikan setiap komponen memiliki tanggung jawab yang jelas.
- Hindari abstraksi yang berlebihan.
- Gunakan penamaan yang jelas dan mudah dipahami.
- Pertahankan struktur proyek yang konsisten.

## 17.2 Alur Pengembangan Fitur

Untuk setiap fitur:

1. Pahami kebutuhan fitur.
2. Rencanakan implementasinya.
3. Implementasikan fitur.
4. Uji fitur tersebut.
5. Perbaiki bug sebelum melanjutkan.
6. Pastikan fungsi yang sudah ada tetap berjalan.
7. Simpan perubahan melalui commit Git.

Jangan mengembangkan banyak fitur sekaligus tanpa melakukan pengujian.

## 17.3 Alur Kerja Git

Gunakan pesan commit yang jelas dan menggambarkan perubahan.

Contoh:

```text
feat: implement cashier product catalog
feat: add order creation workflow
feat: implement kitchen realtime updates
feat: add owner sales dashboard
fix: prevent duplicate checkout requests
fix: handle demo reset generation changes
style: refine kitchen workspace layout
```

## 17.4 Batasan Penting

- Jangan mengimplementasikan pemrosesan pembayaran sungguhan.
- Jangan menggunakan informasi pelanggan asli.
- Jangan mengimplementasikan autentikasi yang tidak diperlukan untuk demo ini.
- Jangan membuat database terpisah untuk setiap peran.
- Jangan menggunakan mock state frontend sebagai pengganti fungsi database yang sebenarnya.
- Jangan menggunakan angka statis untuk statistik dashboard.
- Jangan menjalankan reset otomatis dari sisi klien.
- Jangan mengorbankan konsistensi data hanya demi kemudahan tampilan.

---

# 18. KRITERIA PENYELESAIAN PROYEK

Proyek dianggap selesai ketika:

- Ketiga ruang kerja berfungsi dengan baik.
- Kasir dapat membuat dan memproses pesanan simulasi.
- Dapur menerima pesanan secara real-time.
- Dapur dapat memperbarui status persiapan pesanan.
- Pemilik dapat memantau aktivitas database demo yang sebenarnya.
- Perubahan ketersediaan produk tersinkronisasi dengan benar.
- Data pembayaran tersimpan dengan benar.
- Analisis penjualan menggunakan data transaksi sebenarnya.
- Reset otomatis berjalan dengan andal.
- Beberapa sesi browser dapat tersinkronisasi dengan benar.
- Penanganan kesalahan sudah diimplementasikan.
- Tata letak responsif berfungsi dengan baik.
- Antarmuka terlihat seperti produk POS komersial yang dirancang secara profesional.

---

# VISI AKHIR PRODUK

Siteworthy Restaurant POS harus menunjukkan lebih dari sekadar dashboard yang terlihat menarik.

Produk ini harus menunjukkan bagaimana teknologi dapat menyederhanakan operasional restoran melalui satu sistem yang terintegrasi.

**Nilai utama produk:**

**Satu Restoran. Tiga Ruang Kerja. Satu Sistem Terintegrasi.**

Kasir mengelola transaksi.

Dapur mengelola persiapan makanan.

Pemilik memantau kinerja bisnis.

Semuanya terhubung melalui satu platform terpusat.

Demo harus terasa seperti produk sungguhan yang dapat dibayangkan oleh pemilik restoran untuk digunakan dalam operasional sehari-hari.