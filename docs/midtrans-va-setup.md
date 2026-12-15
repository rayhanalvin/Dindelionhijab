# Konfigurasi Pembayaran Midtrans (Virtual Account) — Dindelion Hijab

Pembayaran pelanggan memakai **Virtual Account (VA) Midtrans** dan diverifikasi
otomatis lewat webhook. Tanpa kredensial, tombol pembayaran menampilkan pesan
konfigurasi (tidak ada VA atau pembayaran fiktif).

## 1. Daftar akun merchant Midtrans
1. Daftar di https://midtrans.com, lengkapi data bisnis, dan tunggu verifikasi.
2. Aktifkan metode **Bank Transfer / Virtual Account** di dashboard Midtrans
   (Settings → Payment channels). Bank yang didukung kode ini: **BCA, BNI, BRI,
   Mandiri, Permata**.
3. Untuk uji coba, pakai **Sandbox** (Data uji, kartu/VA simulasi).

## 2. Ambil kunci
1. Dashboard Midtrans → **Settings → Access Keys**.
2. Salin **Server Key** (Sandbox dan Production berbeda).

## 3. Set Environment Variables di Vercel
Vercel → Project → Settings → Environment Variables:

- `MIDTRANS_SERVER_KEY` — Server key Midtrans (wajib).
- `MIDTRANS_IS_PRODUCTION` — `true` untuk produksi, kosong untuk sandbox.
- `NEXT_PUBLIC_APP_URL` — `https://<domain-produksi>`.

Lalu **Redeploy**.

## 4. Set Webhook (Notification URL)
Dashboard Midtrans → **Settings → Configuration → Payment Notification URL**:

- Produksi: `https://<domain-produksi>/api/webhooks/midtrans`
- Sandbox: URL deploy preview Anda, contoh `https://<preview>/api/webhooks/midtrans`

Webhook diverifikasi dengan signature SHA512 (`order_id` + `status_code` +
`gross_amount` + server key). Nominal wajib sama dengan total pesanan, dan
setiap event disimpan sekali (idempotensi).

## 5. Tambah metode di aplikasi
Buka **Admin → Settings → Pengaturan Pembayaran** dan tambahkan metode dengan:

- Jenis: **Virtual Account**
- Nama bank: `BCA`, `BNI`, `BRI`, `Mandiri`, atau `Permata`
- Aktif: ya

Pelanggan lalu memilih bank di halaman Pembayaran dan memperoleh nomor VA,
nominal, petunjuk, dan batas waktu 24 jam secara otomatis.

## 6. Uji (sandbox)
1. Buat pesanan uji, buka `/payment/<nomor-pesanan>`, pilih bank, tekan
   **Buat Nomor Virtual Account**.
2. Bayar memakai simulator VA sandbox Midtrans (menu Simulation).
3. Webhook mengubah status pembayaran menjadi **Berhasil** dan pesanan menjadi
   **Pembayaran Terverifikasi**, lalu muncul di **Orders → Menunggu Persetujuan Admin**.

## Catatan
- Kredensial hanya di server. Jangan menaruh server key di frontend/repo (Bab 8).
- Tidak ada nomor VA fiktif pada produksi: nomor VA selalu berasal dari Midtrans.
