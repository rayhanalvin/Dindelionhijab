---
trigger: always_on
description: "Stack teknologi, library yang diizinkan, dan keputusan teknis Dindelion Hijab (Bab 10)."
---

# Tech Stack & Keputusan Teknis (Bab 10)

## Bahasa & Framework
- Website: Next.js (App Router) + TypeScript, versi stabil terbaru.
- Backend: Route Handlers Next.js dan Server Actions. Satu backend dipakai website dan aplikasi HP.
- Aplikasi HP: Expo (React Native) + TypeScript + Expo Router. Satu basis kode menghasilkan APK, AAB, dan IPA.
- Database: Neon DB PostgreSQL dengan Prisma ORM.

## Tampilan Antarmuka
- Website: Tailwind CSS (komponen buatan sendiri), ikon Lucide, grafik Recharts.
- Aplikasi HP: NativeWind, ikon Lucide, dan expo-font untuk Cormorant Garamond dan DM Sans.

## Autentikasi
- Auth.js (NextAuth v5): Credentials (username atau email, password bcrypt) dan Google OAuth. Sesi cookie httpOnly.
- Verifikasi email dan reset password memakai token di tabel VerificationToken.
- Aplikasi HP login melalui `/api/mobile/login`, Google melalui browser, token disimpan di SecureStore. Token berlaku 30 hari dan dapat dicabut.

## Keputusan Teknis
- Penyimpanan objek: Vercel Blob (akses privat untuk dokumen dan cadangan, akses publik untuk gambar katalog).
- Email: Resend.
- Ongkir dan pelacakan resi: RajaOngkir melalui server.
- Pembayaran: Midtrans Snap (QRIS, virtual account, transfer, e-wallet). Verifikasi SHA512 dari `order_id`, `status_code`, `gross_amount`, dan server key. Refund memakai API refund Midtrans.
- Rate limit: tabel RateLimit di Neon, bukan layanan luar.
- Cadangan harian: cron Vercel (paket Hobby hanya cron harian) mengekspor data penting ke Vercel Blob privat. Pesanan kedaluwarsa juga diproses saat halaman dimuat dan dari webhook expire.
- PDF: @react-pdf/renderer. Excel: exceljs.
- Rilis aplikasi HP: EAS Build.
- Pengujian: Vitest (logika bisnis: stok, harga, status, alokasi laba) dan Playwright (alur utama website). Pengujian sebelum deploy.
- Zona waktu tampilan: Asia/Jakarta. Semua nilai uang disimpan sebagai integer Rupiah tanpa desimal.

## Larangan Library
- Jangan menambah library bila fitur bisa dibuat dengan bawaan stack. Library hanya untuk kebutuhan nyata: grafik, PDF, Excel, email, dan ikon.
- Jangan membuat abstraksi atau file pembantu untuk satu pemakaian.
