# AGENTS.md — Instruksi Wajib AI Coding Agent

> **WAJIB DIBACA PERTAMA SETIAP KALI MENERIMA PROMPT.**
> Dokumen ini adalah pintu masuk utama bagi semua AI coding agent yang bekerja di repositori **Siteworthy Restaurant POS (DemoPOS)**.

---

## 1. Protokol Awal Setiap Prompt

Setiap kali pengguna memberikan prompt baru:

1. **Baca file ini (`AGENTS.md`) terlebih dahulu.**
2. **Identifikasi topik/permintaan pengguna** (misalnya: setup project, database/RPC, UI Kasir/Dapur/Pemilik, desain responsif, bug fix, testing, deployment, atau perubahan dokumentasi).
3. **Baca semua file Markdown yang berkesinambungan** dengan permintaan tersebut menggunakan tabel pemetaan di Bagian 2. Jangan hanya membaca satu file jika task berkaitan dengan beberapa area.
4. **Ikuti aturan Central AI-Memory** di `E:\Coding\Freelance\AI-Memory\AI-MEMORY.md` untuk pekerjaan teknis yang substansial:
   - Core: `01-Personal/GLOBAL_INSTRUCTIONS.md`
   - Contextual (development): `01-Personal/DEVELOPMENT_STANDARDS.md` & `01-Personal/WORKFLOW_PREFERENCES.md`
5. **Periksa kondisi kode/file aktual** sebelum mengusulkan atau membuat perubahan. Jangan berasumsi fitur sudah ada jika belum dicek.

---

## 2. Pemetaan File Wajib Berdasarkan Permintaan

| Jenis Permintaan / Task | File Project yang Wajib Dibaca | File AI-Memory yang Relevan |
|---|---|---|
| Semua prompt awal / orientasi sesi baru | `AGENTS.md`, `README.md`, `TASKS.md` | `AI-MEMORY.md`, `GLOBAL_INSTRUCTIONS.md` |
| Setup project, folder structure, tech stack, dependency | `README.md`, `ARCHITECTURE.md`, `PROJECT_BRIEF.MD` (Bag. 2, 15, 17), `TASKS.md` | `DEVELOPMENT_STANDARDS.md`, `WORKFLOW_PREFERENCES.md` |
| Database schema, migration, seed, RLS, RPC, idempotency | `ARCHITECTURE.md`, `PROJECT_BRIEF.MD` (Bag. 7, 9, 10, 13, 14), `TASKS.md` | `DEVELOPMENT_STANDARDS.md` |
| Real-time sync & `demo_state.generation` / auto-reset 6 jam | `ARCHITECTURE.md`, `PROJECT_BRIEF.MD` (Bag. 8, 9, 14), `TASKS.md` | `DEVELOPMENT_STANDARDS.md` |
| Ruang Kerja `/` (pemilihan peran) & navigasi | `ARCHITECTURE.md`, `PROJECT_BRIEF.MD` (Bag. 3, 11, 12), `TASKS.md` | `DEVELOPMENT_STANDARDS.md` |
| Ruang Kerja `/cashier` (katalog, meja, keranjang, bayar, struk, riwayat) | `ARCHITECTURE.md`, `PROJECT_BRIEF.MD` (Bag. 4, 8, 11, 12, 14), `TASKS.md` | `DEVELOPMENT_STANDARDS.md` |
| Ruang Kerja `/kitchen` (KDS, status, grouping, timer, notifikasi) | `ARCHITECTURE.md`, `PROJECT_BRIEF.MD` (Bag. 5, 8, 11, 12, 14), `TASKS.md` | `DEVELOPMENT_STANDARDS.md` |
| Ruang Kerja `/owner` (dashboard, grafik, produk, meja, aktivitas) | `ARCHITECTURE.md`, `PROJECT_BRIEF.MD` (Bag. 6, 8, 11, 12, 14), `TASKS.md` | `DEVELOPMENT_STANDARDS.md` |
| Desain UI/UX & responsif (PC, laptop, tablet iPad/Tab, ponsel) | `ARCHITECTURE.md` (Bag. Responsif & UI), `PROJECT_BRIEF.MD` (Bag. 11, 12), `TASKS.md` | `DEVELOPMENT_STANDARDS.md` |
| Bug fixing / debugging / error handling | `ARCHITECTURE.md`, `TASKS.md`, bagian terkait di `PROJECT_BRIEF.MD` (Bag. 14, 16) | `GLOBAL_INSTRUCTIONS.md` (RCA), `WORKFLOW_PREFERENCES.md` |
| Testing & QA / verifikasi skenario A–F | `TASKS.md`, `PROJECT_BRIEF.MD` (Bag. 16, 18), `ARCHITECTURE.md` | `DEVELOPMENT_STANDARDS.md` |
| Deployment, env vars, keamanan, Git | `README.md`, `ARCHITECTURE.md`, `PROJECT_BRIEF.MD` (Bag. 10, 17.3), `TASKS.md` | `GLOBAL_INSTRUCTIONS.md`, `WORKFLOW_PREFERENCES.md` |
| Perubahan requirements / scope / arsitektur | `PROJECT_BRIEF.MD`, `ARCHITECTURE.md`, `TASKS.md`, `README.md` | `GLOBAL_INSTRUCTIONS.md` (wajib persetujuan!) |

> Jika satu prompt mencakup beberapa area sekaligus (contoh: *"buat halaman Kasir lengkap dengan RPC create order"*), gabungkan semua file dari baris yang relevan.

---

## 3. Prinsip & Batasan Wajib Project (Non-Negotiable)

Ringkasan cepat agar tidak ada aturan inti yang terlewat:

1. **Bahasa Komunikasi:** Gunakan Bahasa Indonesia yang jelas dan mudah dipahami (istilah teknis Inggris tetap boleh dipakai bila umum).
2. **Satu Database Bersama:** Semua ruang kerja (`/`, `/cashier`, `/kitchen`, `/owner`) memakai **1 database Supabase PostgreSQL** dengan **Supabase Realtime**. Jangan pisahkan database per role.
3. **Tanpa Auth & Tanpa Payment Gateway Asli:** Ini adalah demo interaktif publik (`Rasa & Co. Kitchen`). Pemilihan peran bukan sistem otorisasi aman, dan pembayaran hanya simulasi. Jangan simpan data pelanggan asli.
4. **Server-Side Source of Truth:** Validasi harga, perhitungan total, transaksi atomik, dan perubahan status valid harus melalui **Next.js Server + PostgreSQL RPC**. Cegah duplikasi pesanan dengan **idempotency key**.
5. **Snapshot Transaksi:** Simpan `product_name` dan `unit_price` di `order_items` agar perubahan menu/harga tidak merusak riwayat transaksi.
6. **Keamanan Demo:** Jangan pernah mengekspos `SUPABASE_SERVICE_ROLE_KEY` di client. Gunakan RLS, validasi backend, dan rate limiting untuk operasi publik.
7. **Auto-Reset Server-Side (6 Jam):** Reset database demo hanya dijalankan dari server/Supabase Cron dengan advisory lock dan `demo_state.generation` (WIB 00:00, 06:00, 12:00, 18:00). Jangan pernah memicu reset langsung dari browser.
8. **Data Nyata, Bukan Mock Statis:** Dashboard Pemilik dan grafik penjualan harus berasal dari data transaksi database demo, bukan angka hardcode.
9. **Kompatibel PC, Laptop, dan Tablet (iPad / Android Tab):** Setiap antarmuka utama wajib nyaman di **PC/desktop, laptop, dan tablet (portrait & landscape)** dengan touch target ramah sentuhan (minimal 44×44px), tanpa interaksi kritis yang bergantung pada hover saja, serta tetap usable di ponsel (terutama `/owner`).
10. **Visual Profesional & Terbatas:** Patuhi palet warna (`#183C32`, `#245B49`, `#F8F7F2`, `#FFFFFF`, `#252923`, `#7B817A`, `#E7E8E2` + warna status) dan tipografi (`Manrope` + `Inter`) di `PROJECT_BRIEF.MD`. Hindari gradient berlebihan, glassmorphism, dan layout AI generik.

---

## 4. Hierarki Prioritas & Persetujuan

1. Instruksi sistem/platform & keselamatan.
2. Personal Memory global (`GLOBAL_INSTRUCTIONS.md`, `DEVELOPMENT_STANDARDS.md`, `WORKFLOW_PREFERENCES.md`).
3. Requirements project yang sudah disetujui (`PROJECT_BRIEF.MD` + tambahan eksplisit user).
4. Instruksi khusus task saat ini.

**Aturan Persetujuan & Dokumentasi:**
- **Boleh dilakukan mandiri** setelah task disetujui: membaca/menganalisis file, menulis kode dalam scope task, memperbaiki bug dalam scope, menjalankan test, memperbarui status checklist/progres di `TASKS.md`.
- **Wajib minta persetujuan dulu** sebelum: mengubah `PROJECT_BRIEF.MD`, mengubah arsitektur/requirements/scope/business rules, mengubah schema database production, menghapus/memindahkan file penting, menambah layanan berbayar, atau melakukan deployment/merge ke `main`.
- **Jangan pernah mengubah Personal Memory** di `E:\Coding\Freelance\AI-Memory\01-Personal\` tanpa persetujuan eksplisit.

---

## 5. Kejujuran, Status Task & Git

- **Evidence-based:** Bedakan fakta yang sudah diverifikasi vs asumsi/rencana. Jangan mengklaim kode jalan, test lulus, atau sudah deploy jika belum benar-benar dijalankan.
- **Status di `TASKS.md`:** Gunakan status konsisten: `TODO`, `IN_PROGRESS`, `REVIEW`, `BLOCKED`, `DONE`.
- **Git:** Jangan bekerja langsung di `main` untuk fitur baru; gunakan feature branch (contoh: `feature/cashier-workspace`) dan pesan commit jelas (contoh: `feat: implement cashier product catalog`). Jangan commit `.env` atau secret apa pun.

---

## 6. Dokumen Project Saat Ini

- [`PROJECT_BRIEF.MD`](./PROJECT_BRIEF.MD) — Sumber kebutuhan utama produk & bisnis.
- [`ARCHITECTURE.md`](./ARCHITECTURE.md) — Arsitektur teknis, database, RPC, Realtime, reset, dan desain responsif PC/Laptop/Tablet.
- [`TASKS.md`](./TASKS.md) — Daftar tugas bertahap, prioritas, status, dan acceptance criteria.
- [`README.md`](./README.md) — Ringkasan project, stack, panduan setup rencana, dan navigasi dokumentasi.
