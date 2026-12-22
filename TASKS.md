# TASKS.md — Siteworthy Restaurant POS

Status: **Perencanaan**. Centang hanya setelah diuji.

## Tahap 0 — Keputusan
- [ ] Setujui/ubah "Keputusan Usulan" di ARCHITECTURE.md
- [ ] Pilih platform hosting (mengizinkan penggunaan komersial)
- [ ] Siapkan 20–30 gambar produk berlisensi jelas, rasio seragam

## Tahap 1 — Fondasi
- [ ] Init Next.js + TypeScript + Tailwind (jika folder berisi README.md, init di folder sementara lalu pindahkan)
- [ ] Setup Git dan `.env.example`
- [ ] Setup Supabase
- [ ] Migration 10 tabel, constraint, index, RLS
- [ ] Seed: Rasa & Co. Kitchen, 5–6 kategori, 20–30 produk, 8–12 meja, `demo_state`
- [ ] Halaman pilih workspace (simpan pilihan, label demo)
- [ ] Navigasi antar workspace

## Tahap 2 — Backend
- [ ] `create_paid_order` + idempotency
- [ ] `update_kitchen_status`
- [ ] `complete_order`, `cancel_order`
- [ ] `upsert_product`
- [ ] Activity log
- [ ] Validasi server + rate limit

## Tahap 3 — Kasir
- [ ] Katalog, pencarian, filter kategori
- [ ] Dine-in/takeaway dan pilih meja
- [ ] Keranjang (jumlah, catatan, diskon)
- [ ] Checkout + simulasi cash/QRIS/card
- [ ] Struk + print
- [ ] Riwayat dan status live

## Tahap 4 — Dapur
- [ ] Kolom New / Preparing / Ready
- [ ] Realtime + reconnect
- [ ] Tombol status
- [ ] Timer dan notifikasi tanpa duplikat

## Tahap 5 — Owner
- [ ] Ringkasan metrik
- [ ] Grafik + filter hari ini / 7 / 30 hari
- [ ] Produk terlaris dan transaksi terbaru
- [ ] Kelola produk
- [ ] Ringkasan meja dan riwayat aktivitas

## Tahap 6 — Reset
- [ ] `reset_demo()` + advisory lock
- [ ] Supabase Cron
- [ ] Pemantauan generation di client
- [ ] Uji reset dan rollback

## Tahap 7 — Uji & Deploy
- [ ] Skenario A: transaksi dasar
- [ ] Skenario B: alur dapur
- [ ] Skenario C: ketersediaan produk
- [ ] Skenario D: sinkron multi-tab/browser
- [ ] Skenario E: reset otomatis
- [ ] Skenario F: error handling
- [ ] Uji operasi bersamaan
- [ ] Responsif: desktop, tablet, ponsel
- [ ] Deploy

## Catatan Progres
_(Tulis tanggal, yang selesai, kendala, langkah berikutnya.)_
