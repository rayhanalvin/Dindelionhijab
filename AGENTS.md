# Dindelion Hijab — Aturan Proyek (Antigravity)

## Identitas Proyek
Toko online resmi Dindelion Hijab (Pashmina Viscose Modal) beserta sistem manajemen bisnis terpadu (pesanan, stok, produksi, keuangan, konten) dalam satu data. Satu backend melayani website (Next.js) dan aplikasi HP Android + iPhone (Expo).

- Sumber kebenaran tunggal: `PRD_Dindelion_Hijab_Website_dan_Aplikasi_HP.md`.
- Acuan rasa desain: `skill.md` (design-taste-frontend). Dipakai sebatas acuan rasa desain, dengan pengecualian yang dicatat di bawah.

## Prioritas Aturan
1. PRD menang atas semua aturan lain (termasuk file ini dan `skill.md`).
2. Bila `skill.md` bertentangan dengan PRD, PRD menang. Contoh nyata: `skill.md` menyarankan stand-in photograph, sedangkan PRD mewajibkan placeholder berlabel "Foto produk" dan melarang foto stok.
3. Aturan di `.agents/rules/` bersifat kumulatif dan menang atas preferensi pribadi agen.

## Aturan Ringkas yang Selalu Berlaku
- Palet: Cream `#FAF5EC`, Rose Blush `#EBCBD7`, Plum `#813A50`, Mauve `#B78D9F`, Cocoa `#594039` (beserta skala di Bab 4). Tidak ada warna di luar palet kecuali warna status.
- Font: Cormorant Garamond (heading), DM Sans (body). Website H1 56px, aplikasi HP H1 36px.
- Bahasa UI: Indonesia. Kata "Kamu" untuk pelanggan, "Kami" untuk brand.
- Jangan pernah menaruh kunci rahasia di frontend, aplikasi HP, atau repo.
- Jangan membuat tombol tanpa fungsi, fitur di luar PRD, atau pembayaran palsu.
- Semua keputusan bisnis (stok, harga, status, alokasi laba, verifikasi webhook) diputuskan di server, bukan di klien.

## Daftar File Aturan
| File | Isi |
| :--- | :--- |
| `.agents/rules/design-system.md` | Palet, tipografi, komponen, larangan UI (Bab 4). |
| `.agents/rules/frontend-taste.md` | Rasa desain dari `skill.md`, disesuaikan untuk storefront. |
| `.agents/rules/tech-stack.md` | Stack, library, keputusan teknis (Bab 10). |
| `.agents/rules/database-schema.md` | Skema Prisma dan konvensi data (Bab 10). |
| `.agents/rules/business-rules.md` | Alur dan aturan Bab 6 (status, stok, pembayaran, keuangan). |
| `.agents/rules/security.md` | Keamanan Bab 8 dan larangan keamanan palsu. |
| `.agents/rules/copywriting.md` | Gaya bahasa, larangan copy, data dummy (Bab 9). |
| `.agents/rules/code-prohibitions.md` | Larangan kode Bab 10. |
| `.agents/rules/pages-access.md` | Daftar halaman Bab 3 dan hak akses Bab 5. |
| `.agents/rules/quality-seo-a11y-perf.md` | SEO, aksesibilitas, performa (Bab 8). |
| `.agents/rules/readme.md` | Panduan README (Bab 10). |
| `.agents/rules/workflow-phases.md` | Tahapan Bab 11 dan protokol eksekusi Bab 12. |

## Protokol Eksekusi
- Kerjakan per FASE (Bab 11), bukan per task kecil. Selesaikan seluruh task di satu fase dalam satu putaran kerja, lalu berhenti.
- Mulai dari Tahap 1 (Fondasi dan Seluruh UI Website). Jangan membuat halaman placeholder atau teks "sedang dalam pengembangan".
- Setelah satu fase: laporkan ringkas (rute/layar jadi, hasil uji, hal yang masih terbuka), lalu TUNGGU konfirmasi user sebelum memulai fase berikutnya.
- Setiap komponen wajib punya state: hover, focus, active, disabled, loading, empty, error.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
