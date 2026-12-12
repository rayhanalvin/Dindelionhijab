# Panduan Google OAuth Dindelion Hijab

Error berikut berasal dari konfigurasi Google Cloud Console / environment, bukan
dari kode aplikasi. Ikuti langkah berikut sesuai jenis error.

## Error "401: invalid_client — The OAuth client was not found"

Ini berarti **Client ID yang dipakai tidak dikenali Google**. Penyebab umum dan
solusinya:

1. **Client ID salah ketik / tidak lengkap.** Salin ulang dari Google Cloud
   Console → Credentials → OAuth 2.0 Client ID. Nilai harus berakhiran
   `.apps.googleusercontent.com`. Perhatikan: Client ID ≠ Client Secret.
2. **Client Secret salah pasangan.** Ambil ulang pasangan dari Client ID yang
   sama. Jangan mencampur Client ID dari satu project dengan Secret dari project lain.
3. **Project Google Cloud yang salah.** Pastikan Client ID berasal dari project
   yang benar (mis. project Dindelion).
4. **Client ID dihapus / dibuat ulang.** Bila OAuth client pernah dihapus,
   Client ID lama tidak berlaku lagi. Buat Client ID baru lalu perbarui
   `AUTH_GOOGLE_ID` dan `AUTH_GOOGLE_SECRET` di Vercel.
5. **Nilai tertukar di Vercel** (Client ID diisi ke Secret, atau sebaliknya).
6. **Variabel hanya diisi untuk Preview, bukan Production.** Pastikan di-scope
   ke **Production**, lalu **Redeploy**.

Cara cek cepat di log: buka Vercel → Runtime Logs, cari baris `[auth]` /
`invalid_client`. Nilai `AUTH_GOOGLE_ID` yang dipakai akan terlihat; bandingkan
dengan Console.

## Error "Access Blocked" atau 400: redirect_uri_mismatch

Berarti OAuth Consent Screen / Redirect URI belum benar. Lihat langkah di bawah.

## 1. Environment Variables di Vercel

Buka Vercel → Project → Settings → Environment Variables (Production),

- `AUTH_SECRET` — wajib. Hasilkan dengan `npx auth secret` atau
  `openssl rand -base64 32`.
- `AUTH_URL` — **kosongkan** agar Auth.js memakai domain produksi Vercel
  otomatis. Isi hanya bila memakai domain sendiri seperti
  `https://dindelionhijab.com`. **Jangan** `http://localhost:3000`.
- `AUTH_GOOGLE_ID` — Client ID dari Google Cloud Console (berakhiran
  `.apps.googleusercontent.com`).
- `AUTH_GOOGLE_SECRET` — Client Secret dari pasangan Client ID yang sama.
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
