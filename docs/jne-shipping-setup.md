# Konfigurasi Pengiriman JNE — Dindelion Hijab

Pemesanan pengiriman JNE, perolehan nomor resi otomatis, pelacakan status, dan
label memakai **API agregator logistik resmi** yang mendukung JNE (mis.
Shipper atau Biteship). Tanpa kredensial, sistem **tidak** membuat resi fiktif —
admin diarahkan mengisi **resi manual** resmi dari JNE.

## 1. Pilih agregator resmi
1. Daftar akun agregator yang mendukung JNE (mis. https://shipper.id atau
   https://biteship.com).
2. Hubungkan akun JNE Anda (atau akun JNE dari agregator) di dashboard agregator.
3. Aktifkan layanan **pemesanan pickup/drop-off** dan **pelacakan**.

## 2. Ambil kredensial
1. Dashboard agregator → **API Keys** / **Developer**.
2. Salin **Base URL** API dan **API key**.

## 3. Set Environment Variables di Vercel
Vercel → Project → Settings → Environment Variables:

- `JNE_AGGREGATOR_BASE_URL` — contoh `https://api.shipper.id/v3` (sesuai dokumen agregator).
- `JNE_AGGREGATOR_API_KEY` — API key agregator.
- `JNE_ORIGIN_CITY` — kota asal gudang, mis. `Bandung`.
- `JNE_ORIGIN_POSTAL_CODE` — kode pos asal.
- `JNE_ORIGIN_ADDRESS` — alamat asal (opsional, jika berbeda dari profil toko).
- `JNE_SENDER_NAME` dan `JNE_SENDER_PHONE` — data pengirim (opsional; default profil toko).

Lalu **Redeploy**.

## 4. Cara pakai di aplikasi
1. Buka **Admin → Orders**. Pilih pesanan dengan metode kirim (bukan Ambil di Toko).
2. Klik **Buat Pengiriman**, pilih layanan JNE (REG/YES/OKE) dan **Drop-off** atau
   **Pickup**.
3. Bila kredensial agregator sudah diisi, **nomor resi resmi otomatis muncul**
   tanpa input ulang, beserta tombol **Cetak Label** jika agregator menyediakan.
4. Klik **Sinkron** untuk memperbarui status perjalanan paket. Status ini juga
   tampil pada halaman **Track Order** pelanggan.
5. Bila kredensial belum ada, klik **Resi Manual** dan isi nomor resi resmi JNE.

## Catatan
- Kredensial hanya di server (Bab 8). Tidak ada kunci di frontend/repo.
- Skema pembayaran agregator berbeda antar penyedia. Kode memakai kontrak umum
  (`/rates`, `/orders`, `/tracking`); sesuaikan pemetaan di `src/lib/jne.ts`
  bila dokumen agregator Anda berbeda.
- Tanpa kredensial, tidak ada nomor resi yang dibuat sistem — mencegah data fiktif.
