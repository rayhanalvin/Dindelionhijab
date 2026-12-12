---
trigger: model_decision
description: "Daftar halaman website dan aplikasi HP (Bab 3) serta pembagian hak akses Pelanggan dan Admin (Bab 5). Baca saat membuat rute, navigasi, atau pemeriksaan akses."
---

# Halaman & Hak Akses (Bab 3, Bab 5)

## Website
### Area Publik (Tanpa Login)
`/`, `/tentang-kami`, `/explore`, `/explore/produk/[slug]`, `/explore/collections`, `/explore/collections/[slug]`, `/explore/style-guide`, `/customer-care`, `/daftar`, `/login`, `/verifikasi-email`, `/lupa-password`, `/reset-password`, `/lengkapi-username`.

### Area Pelanggan (Wajib Login)
`/bag`, `/checkout`, `/payment/[nomorPesanan]`, `/track-order`, `/track-order/[nomorPesanan]`, `/akun`, `/akun/profil`, `/akun/pesanan`, `/akun/wishlist`, `/akun/alamat`, `/akun/ulasan`, `/akun/voucher`, `/akun/return-refund`, dan Logout.

### Area Admin (Wajib Login Admin)
`/admin`, `/admin/orders`, `/admin/products`, `/admin/inventory`, `/admin/production`, `/admin/customers`, `/admin/finance`, `/admin/marketing`, `/admin/content`, `/admin/reports`, `/admin/settings`.

### Endpoint Sistem
`/api/auth/[...nextauth]`, `/api/webhooks/midtrans`.

## Aplikasi HP (Android dan iPhone)
Splash, Home, Explore, Detail Produk, Collections, Detail Collection, Style Guide, Tentang Kami, Customer Care, Login, Daftar, Verifikasi Email, Lupa Password, Reset Password, Lengkapi Username, Shopping Bag, Checkout, Payment (Midtrans Snap di dalam aplikasi), Track Order, Detail Track Order, Account Menu, Form Ulasan.

## Hak Akses (Bab 5)
| Menu / Halaman | Publik | Pelanggan | Admin |
| :--- | :---: | :---: | :---: |
| Home, Tentang Kami, Explore, Style Guide, Collections, Customer Care | Ya | Ya | Ya |
| Daftar, Login, Verifikasi, Reset Password | Ya | Ya (sesuai kondisi akun) | Ya |
| Shopping Bag, Checkout, Payment | Tidak | Ya | Tidak |
| Track Order (pesanan milik sendiri) | Tidak | Ya | Ya |
| Account Menu (seluruh halaman akun) | Tidak | Ya | Tidak |
| Review (menulis ulasan) | Tidak | Ya | Tidak |
| Dashboard dan seluruh menu admin | Tidak | Tidak | Ya |
| Edit peran pengguna | Tidak | Tidak | Ya |

- Pengunjung yang belum login hanya dapat melihat konten publik dan katalog, tidak dapat bertransaksi.
- Semua pemeriksaan akses dilakukan di server. Halaman admin tanpa peran admin dialihkan ke Login.
