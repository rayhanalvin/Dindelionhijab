# Panduan Google OAuth Dindelion Hijab

Error **"Access Blocked"** atau **400: redirect_uri_mismatch** berasal dari
konfigurasi Google Cloud Console, bukan dari kode. Ikuti langkah berikut.

## 1. Environment Variables di Vercel

Buka Vercel → Project → Settings → Environment Variables (Production),

- `AUTH_SECRET` — wajib. Hasilkan dengan `npx auth secret` atau
  `openssl rand -base64 32`.
- `AUTH_URL` — **kosongkan** agar Auth.js memakai domain produksi Vercel
  otomatis. Isi hanya bila memakai domain sendiri seperti
  `https://dindelionhijab.com`. **Jangan** `http://localhost:3000`.
- `AUTH_GOOGLE_ID` — Client ID dari Google Cloud Console.
- `AUTH_GOOGLE_SECRET` — Client Secret dari Google Cloud Console.
- `NEXT_PUBLIC_APP_URL` — `https://<domain-produksi>` (untuk metadata dan sitemap).

Setelah mengubah variabel, **Redeploy** agar nilai baru dipakai.

## 2. Google Cloud Console → APIs & Services → Credentials

Buat (atau buka) OAuth 2.0 Client ID jenis **Web application**, lalu isi:

**Authorized JavaScript origins**

```
https://<domain-produksi>
```
Contoh: `https://dindelionhijab.vercel.app` dan `https://dindelionhijab.com`.

**Authorized redirect URIs** (harus persis sama)

```
https://<domain-produksi>/api/auth/callback/google
```

Tambahkan juga versi preview bila perlu (mis. `https://dindelion-xxxx.vercel.app/api/auth/callback/google`).

## 3. OAuth Consent Screen

- **User type**: External.
- **Publishing status**: bila masih **Testing**, hanya akun yang terdaftar di
  **Test users** yang bisa masuk → inilah penyebab umum "Access Blocked".
  Tambahkan email pelanggan di **Test users** ATAU tekan **Publish App**.
- **Scopes**: minimal `userinfo.email`, `userinfo.profile`, `openid`.
- Isi **App name**, **User support email**, dan **Developer contact email**.

## 4. Setelah Konfigurasi

1. Simpan, tunggu beberapa menit agar propagasi Google selesai.
2. Uji di domain produksi, bukan localhost.
3. Pelanggan diarahkan ke Home setelah masuk. Akun Google disinkronkan ke Neon
   DB; email yang sama ditautkan ke akun lama (tidak ada duplikasi), dan
   username tetap dipakai sebagai nama akun pelanggan.

## Catatan
- Konfigurasi ini memerlukan akses pemilik akun Google Cloud. Kode aplikasi
  sudah benar; hanya pengaturan eksternal ini yang perlu dilakukan manual.
