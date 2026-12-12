---
trigger: always_on
description: "Tahapan pengerjaan Bab 11 dan protokol eksekusi Bab 12 Dindelion Hijab."
---

# Tahapan Pengerjaan & Protokol Eksekusi (Bab 11, Bab 12)

## Protokol Eksekusi (wajib)
1. Kerjakan per FASE (Milestone), bukan per task kecil. Selesaikan seluruh task dalam satu fase sampai tuntas dalam satu putaran kerja, lalu berhenti.
2. Mulai dari Tahap 1. Jangan membuat halaman placeholder atau teks "sedang dalam pengembangan".
3. Setelah satu fase selesai: laporkan ringkas (apa yang dibuat, daftar rute/layar jadi, hasil uji, hal yang masih terbuka), lalu TUNGGU konfirmasi user sebelum memulai fase berikutnya.
4. Jangan menambah fitur di luar PRD. Jangan membuat tombol tanpa fungsi. Jangan membuat pembayaran palsu.
5. Patuhi Tech Stack (Bab 10), skema database (Bab 10), Design System (Bab 4), Keamanan (Bab 8), Copywriting (Bab 9), serta Larangan Kode dan Panduan README (Bab 10).
6. Setiap aturan bisnis (urutan status, batas 24 jam, reservasi stok, alokasi laba 60/20/10/10, verifikasi webhook) mengikuti Bab 6 secara persis.

## Daftar Fase
### Tahap 1: Fondasi Proyek dan Seluruh UI Website
Task 1.1 Foundations & Design System; 1.2 Layout & Navigasi Website; 1.3 Home; 1.4 Tentang Kami; 1.5 Explore; 1.6 Detail Produk; 1.7 Collections; 1.8 Style Guide; 1.9 Customer Care; 1.10 Daftar/Login/Halaman Akun Publik; 1.11 Shopping Bag/Checkout/Payment (tampilan); 1.12 Track Order & Account Menu; 1.13 Dashboard & Menu Admin. Data tampilan memakai tipe data yang sama dengan API.

### Tahap 2: Database, Autentikasi, dan Logika Bisnis
Task 2.1 Skema Prisma & Neon; 2.2 Autentikasi Credentials & Google; 2.3 Lengkapi Username Google; 2.4 Katalog & Detail dari DB; 2.5 Shopping Bag & Wishlist; 2.6 Checkout/Reservasi/Nomor Pesanan; 2.7 Ongkir RajaOngkir; 2.8 Status Pesanan & Alokasi Stok; 2.9 Review Verified Purchase; 2.10 Account Menu & Retur; 2.11 Admin Orders; 2.12 Admin Products & Website Content; 2.13 Admin Inventory; 2.14 Admin Production & Suppliers; 2.15 Admin Customers; 2.16 Admin Finance; 2.17 Admin Marketing; 2.18 Admin Dashboard & Reports; 2.19 Admin Settings, Notifikasi, Audit Log.

### Tahap 3: Integrasi Pembayaran, Pengiriman, Email, dan Keamanan
Task 3.1 Midtrans Snap & Webhook; 3.2 Batas Pembayaran & Refund; 3.3 Tracking Ekspedisi & Resi; 3.4 Email Transaksional (Resend); 3.5 Notifikasi In-App Admin; 3.6 Keamanan & Rate Limit; 3.7 Cadangan Harian.

### Tahap 4: Aplikasi HP Android dan iPhone (Expo)
Task 4.1 Setup Expo & Design System Aplikasi; 4.2 Navigasi Tab & Drawer Explore; 4.3 Layar Home & Katalog; 4.4 Detail Produk, Collections, Style Guide; 4.5 Tentang Kami & Customer Care; 4.6 Login, Daftar, Akun; 4.7 Shopping Bag, Checkout, Payment; 4.8 Track Order & Account Menu; 4.9 Build APK, AAB, IPA (EAS Build).

### Tahap 5: Uji, Build, Deploy Vercel, dan Rilis Aplikasi
Task 5.1 Uji Website; 5.2 Uji Aplikasi HP; 5.3 Uji Aksesibilitas, SEO, Performa; 5.4 Bersih-bersih Kode; 5.5 Deploy Website ke Vercel; 5.6 Rilis Google Play & App Store/TestFlight; 5.7 README.

## Asumsi Kunci (Bab 2)
- Admin pertama dari `ADMIN_EMAIL`. Admin tambahan dibuat admin yang ada. Pelanggan tidak bisa mengubah peran sendiri.
- Pesanan belum dibayar dibatalkan otomatis setelah 24 jam; stok dilepas.
- Retur maksimal 7 hari setelah Delivered; refund penuh per pesanan.
- VIP: total belanja minimal Rp 2.000.000. Baru: 1 pesanan selesai. Repeat: 2 pesanan selesai atau lebih.
- Ongkir dan resi memakai RajaOngkir.
- Penjualan manual (Shopee, WhatsApp, Instagram, Offline) dicatat admin, status pembayaran diisi admin, tanpa gateway.
- Kanal pembelian dicatat untuk setiap pesanan (Website, Aplikasi, Shopee, WhatsApp, Instagram, Offline).

## Di Luar Cakupan MVP
- Dashboard admin di aplikasi HP. Admin hanya memakai website.
- Semua fitur di luar daftar "Yang Dikerjakan" Bab 2.
