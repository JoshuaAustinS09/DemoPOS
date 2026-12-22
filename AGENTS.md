# AGENTS.md — Aturan Kerja AI Agent

## 1. WAJIB: Baca dulu, baru kerja

Sebelum menulis atau mengubah kode, file, atau skema apa pun:

1. Pahami permintaan saat ini.
2. Baca **selalu**: `TASKS.md` (posisi pengerjaan) dan file ini.
3. Baca semua dokumen yang berkaitan dengan permintaan (tabel di bawah). Buka isinya, jangan mengandalkan ingatan sesi sebelumnya.
4. Sebutkan singkat file apa yang sudah dibaca dan rencana kerjanya.
5. Baru implementasikan.

| Yang dikerjakan | Baca di PROJECT_BRIEF.MD | Baca di ARCHITECTURE.md |
|---|---|---|
| Setup / fondasi | §2, §15, §17 | Stack, Struktur Folder, Env |
| Database, migration, seed | §7, §13 | Data, Status |
| RPC / backend | §7.3, §10, §14 | Alur Tulis, Status, Keamanan |
| Kasir | §4, §11, §12 | Alur Tulis, Status, Realtime |
| Dapur | §5, §11, §12 | Status, Realtime |
| Owner | §6, §11, §12 | Data, Realtime |
| Realtime | §8 | Realtime |
| Reset demo | §9 | Reset |
| UI / desain | §11, §12 | Struktur Folder |
| Testing / deploy | §16, §18 | Keamanan, Env |

Kalau ada dokumen `.md` lain yang terkait (catatan fitur, handoff), baca juga. Kalau dokumen yang dibutuhkan tidak ada, beri tahu, jangan menebak isinya.

## 2. Jika dokumen bertentangan

- `PROJECT_BRIEF.MD` adalah sumber kebenaran untuk kebutuhan.
- `ARCHITECTURE.md` adalah acuan teknis.
- Instruksi terbaru dari pemilik proyek boleh mengubah keduanya, tapi catat perubahannya di dokumen terkait.
- Item di bagian "Keputusan Usulan" pada `ARCHITECTURE.md` harus dikonfirmasi ke pemilik proyek sebelum diimplementasikan.

## 3. Cara kerja

- Satu fitur per langkah: pahami → rencanakan → implementasi → uji → perbaiki → cek regresi → commit.
- Kerjakan hanya yang diminta. Jangan menambah fitur atau dependency tanpa alasan yang jelas.
- Jangan mengubah migration yang sudah dijalankan; buat migration baru.
- Format commit: `feat:`, `fix:`, `style:`, `docs:`, `chore:`.

## 4. Larangan keras

- Jangan menaruh service role key di kode client atau di Git.
- Jangan menulis ke database langsung dari browser.
- Jangan memakai total atau harga dari client sebagai nilai sah.
- Jangan memakai mock state atau angka statis sebagai pengganti data database.
- Jangan menjalankan reset dari client.
- Jangan menambah login, payment gateway asli, atau data pelanggan asli.
- Jangan membuat database terpisah per role.

## 5. Selesai berarti

- `npm run lint`, type check, dan `npm run build` lolos.
- Fitur diuji; kondisi loading, sukses, dan error ada.
- Checklist di `TASKS.md` diperbarui (centang hanya yang sudah diuji).
- Dokumen diperbarui jika skema, struktur, atau keputusan berubah.
- Laporkan apa yang dikerjakan, apa yang belum, dan apa yang belum diuji.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
