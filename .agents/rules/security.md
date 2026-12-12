---
trigger: always_on
description: "Keamanan server, validasi, dan larangan keamanan palsu Dindelion Hijab (Bab 8). Berlaku untuk website dan aplikasi HP."
---

# Keamanan (Bab 8)

## Wajib
- Validasi input di server (Zod) untuk semua form dan endpoint API.
- Password disimpan dengan bcrypt. Sesi memakai cookie httpOnly, secure, dan SameSite=Lax.
- Setiap endpoint admin memeriksa peran di server. Akses halaman admin tanpa peran admin dialihkan ke Login.
- Seluruh query database memakai Prisma dengan parameter. Input dibersihkan dari HTML pada ulasan dan catatan.
- Unggahan file dicek jenis dan ukurannya di server. File diberi nama acak.
- Audit log mencatat perubahan harga, stok, status pesanan, refund, peran, dan konfigurasi pembayaran.
- Data pribadi (WhatsApp, alamat, email) hanya ditampilkan kepada pemilik akun dan admin.
- Rate limit di tabel RateLimit untuk login, daftar, ulasan, feedback, dan waitlist.

## Larangan Keamanan Palsu
- Jangan memeriksa hak akses, harga, stok, atau status pesanan hanya di browser atau aplikasi HP. Pemeriksaan selalu di server dan database.
- Jangan menaruh kunci rahasia (server key Midtrans, API key ongkir, secret Google, AUTH_SECRET, token Blob) di kode frontend, aplikasi HP, atau repo. Kunci hanya ada di variabel lingkungan server.
- Jangan menerima notifikasi pembayaran tanpa verifikasi signature dan pencocokan nominal.
- Jangan membiarkan pelanggan mengubah perannya atau harga produk dari browser.
- Jangan menulis klaim mutlak seperti "tidak bisa dibobol" atau "100% aman". Perlindungan yang ada disebut beserta batasnya.
- Jangan menyimpan password atau token reset dalam teks biasa.

## Perlindungan & Risiko (Bab 8)
- Data pribadi dan keuangan: akses berbasis peran, sesi aman, enkripsi koneksi, audit log.
- Spam pada form publik: batas percobaan per alamat IP di tabel RateLimit, validasi panjang input, verifikasi email.
- Webhook palsu: verifikasi signature, pencocokan nominal, idempotensi.
- Kehilangan data: cadangan harian terenkripsi ke penyimpanan privat dan prosedur pemulihan yang diuji.
