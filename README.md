# Siteworthy Restaurant POS

Demo POS restoran berbasis web untuk restoran fiktif **Rasa & Co. Kitchen**.
**Satu Restoran. Tiga Ruang Kerja. Satu Sistem Terintegrasi.**

> Purwarupa demonstrasi, bukan POS produksi. Semua pembayaran simulasi. Jangan memasukkan data pelanggan asli.

**Status:** tahap perencanaan (lihat `TASKS.md`).

## Workspace
| Route | Fungsi |
|---|---|
| `/` | Pilih ruang kerja (tanpa login) |
| `/cashier` | Pesanan, pembayaran, struk, riwayat |
| `/kitchen` | Kitchen Display System |
| `/owner` | Dashboard, penjualan, produk, aktivitas |

Semua pengunjung berbagi satu database yang tersinkron real-time dan direset otomatis setiap 6 jam (00, 06, 12, 18 WIB).

## Teknologi
Next.js, TypeScript, Tailwind CSS, Lucide, Recharts, Supabase.

## Menjalankan Lokal
Berlaku setelah Tahap 1 selesai. Butuh Node.js LTS, project Supabase, dan Supabase CLI.

```bash
npm install
cp .env.example .env.local     # isi kredensial Supabase
npx supabase link --project-ref <PROJECT_REF>
npx supabase db push --include-seed
npm run dev
```
Buka http://localhost:3000. Jangan commit `.env.local`.

## Deployment
Pakai hosting yang mendukung Next.js dan mengizinkan penggunaan komersial (cek syarat paket; paket Hobby Vercel hanya untuk non-komersial). Isi environment variables di dashboard hosting dan aktifkan jadwal reset di Supabase.

## Dokumentasi
- `PROJECT_BRIEF.MD` — kebutuhan produk
- `ARCHITECTURE.md` — desain teknis
- `TASKS.md` — rencana dan progres
- `AGENTS.md` — aturan untuk AI agent
