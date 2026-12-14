# Konfigurasi Email Service (Resend) — Dindelion Hijab

Fitur **Lupa Password**, **verifikasi email**, dan **notifikasi pesanan** memakai
Resend. Bila `RESEND_API_KEY` belum diisi, email **tidak dikirim** dan hanya
dicatat di log server (tidak ada simulasi keberhasilan). Ikuti langkah berikut.

## 1. Buat akun Resend & API key
1. Daftar di https://resend.com.
2. Buka **API Keys** → **Create API Key** → salin nilainya (diawali `re_`).
3. Buka **Domains** → tambahkan domainmu (mis. `dindelionhijab.com`) lalu
   verifikasi DNS (SPF, DKIM, lalu DMARC). Bila belum punya domain, Resend
   menyediakan pengirim uji `onboarding@resend.dev` untuk pengujian terbatas.

## 2. Set Environment Variables di Vercel
Vercel → Project → Settings → Environment Variables (**Production**):

- `RESEND_API_KEY` — API key dari langkah 1.
- `EMAIL_FROM` — pengirim, mis. `Dindelion Hijab <care@dindelionhijab.com>`.
  Alamat domainnya harus sudah terverifikasi di Resend.
- `NEXT_PUBLIC_APP_URL` — `https://<domain-produksi>` (untuk tautan reset/verifikasi).

Lalu **Redeploy**.

## 3. Uji
1. Buka `/lupa-password`, masukkan email akun yang terdaftar, kirim.
2. Periksa kotak masuk/spam. Tautan reset berlaku **60 menit** dan **sekali pakai**.
3. Buka `/daftar` untuk akun baru → email verifikasi akan terkirim.
4. Cek **Vercel → Runtime Logs**: bila muncul `[email] RESEND_API_KEY belum
   diisi`, variabel belum terbaca — pastikan sudah diset untuk Production lalu redeploy.

## Catatan
- Konfigurasi ini memerlukan akun email/Resend milik pemilik. Kode aplikasi sudah
  benar; hanya kredensial yang perlu disediakan manual.
- Kode tidak pernah mencatat tautan/token ke log (Bab 8).
