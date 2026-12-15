# Menyiapkan Kredensial Rahasia — Dindelion Hijab

Kunci rahasia (Midtrans, JNE, Resend) **tidak boleh** diisi oleh AI atau
disimpan di repo. Isi lewat salah satu cara berikut.

## Cara 1: Skrip interaktif (paling mudah)

Buka PowerShell di folder proyek, lalu jalankan:

```powershell
npm run setup:env
```

Skrip meminta satu per satu nilai yang Anda miliki. Ketikan tidak ditampilkan di
layar untuk kunci rahasia. Tekan Enter untuk melewati yang belum ada.

## Cara 2: Perintah Vercel satu per satu

```powershell
npx vercel env add MIDTRANS_SERVER_KEY production
npx vercel env add JNE_AGGREGATOR_BASE_URL production
npx vercel env add JNE_AGGREGATOR_API_KEY production
npx vercel env add JNE_ORIGIN_CITY production
npx vercel env add JNE_ORIGIN_POSTAL_CODE production
npx vercel env add RESEND_API_KEY production
npx vercel env add EMAIL_FROM production
npx vercel env add AUTH_SECRET production
```

## Cara 3: Lewat halaman Vercel

Vercel → Project → **Settings → Environment Variables → Add New** (pilih
Production). Lalu **Redeploy**.

## Daftar variabel

| Variabel | Wajib | Cara mendapatkannya |
| :--- | :--- | :--- |
| `MIDTRANS_SERVER_KEY` | Ya (untuk VA) | Dashboard Midtrans → Settings → Access Keys → Server Key |
| `MIDTRANS_IS_PRODUCTION` | Sudah diisi `false` | Ubah ke `true` saat produksi nyata |
| `JNE_AGGREGATOR_BASE_URL` | Ya (untuk resi otomatis) | Dashboard agregator → API/Developer |
| `JNE_AGGREGATOR_API_KEY` | Ya (untuk resi otomatis) | idem |
| `JNE_ORIGIN_CITY` | Ya (untuk tarif) | Kota asal gudang, mis. `Bandung` |
| `JNE_ORIGIN_POSTAL_CODE` | Ya (untuk tarif) | Kode pos asal, mis. `40111` |
| `JNE_SENDER_NAME` | Opsional | Nama pengirim di label |
| `JNE_SENDER_PHONE` | Opsional | Nomor pengirim di label |
| `AUTH_SECRET` | Ya | `npx auth secret` atau `openssl rand -base64 32` |
| `RESEND_API_KEY` | Ya (untuk email) | Dashboard Resend → API Keys |
| `EMAIL_FROM` | Ya (untuk email) | Pengirim terverifikasi, mis. `Dindelion <care@domain>` |
| `BLOB_READ_WRITE_TOKEN` | Opsional | Vercel → Storage → Blob |

Setelah mengisi, jalankan **Redeploy** di Vercel agar nilai terbaca.

## Sangat penting

- Jangan pernah menempelkan kunci rahasia ke chat, commit, atau file di repo.
- Setelah mengisi `MIDTRANS_SERVER_KEY`, tambahkan metode **Virtual Account**
  (nama bank: BCA/BNI/BRI/Mandiri/Permata) di **Admin → Settings**.
- Set Webhook Midtrans ke: `https://dindelionhijab.vercel.app/api/webhooks/midtrans`
- Panduan rinci: `docs/midtrans-va-setup.md` dan `docs/jne-shipping-setup.md`.
