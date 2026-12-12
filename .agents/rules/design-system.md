---
trigger: always_on
description: "Palet warna, tipografi, radius, dan larangan UI Dindelion Hijab (Bab 4). Terapkan ke website dan aplikasi HP."
---

# Design System Dindelion Hijab (Bab 4)

## Palet
- Latar utama: Cream `#FAF5EC`.
- Latar kartu dan aksen lembut: Rose Blush `#EBCBD7`.
- Brand utama (tombol utama, tautan aktif, fokus): Plum `#813A50`.
- Aksen sekunder (garis bawah, hover, ikon non-utama): Mauve `#B78D9F`.
- Teks utama: Cocoa `#594039`.
- Skala Plum: 50 `#FBF4F6`, 100 `#F3E3E9`, 200 `#EBCBD7`, 300 `#D6A9B9`, 400 `#B78D9F`, 500 `#9A6A7F`, 600 `#813A50`, 700 `#6A2E41`, 800 `#52233A`, 900 `#3D1A2B`.
- Skala Cocoa: 50 `#F7F3F1`, 300 `#A89189`, 500 `#7A625A`, 600 `#594039`, 800 `#3A2A25`.
- Warna status (sukses, peringatan, error): hijau, kuning, merah yang diredam agar serasi dengan palet.

## Tipografi
- Heading: Cormorant Garamond. H1 desktop 56px, H2 40px, H3 28px. Di aplikasi HP H1 turun ke 36px.
- Body: DM Sans 16px, line-height 1.6, maksimal 70 karakter per baris.

## Aturan Komponen
- Radius tombol 8px, radius kartu 16px, radius gambar produk 12px.
- Bayangan halus dan konsisten, satu tingkat saja. Tombol tanpa bayangan.
- Hover hanya pada elemen yang bisa diklik.
- Nuansa: fashion editorial romantis dan feminin, ruang kosong luas, foto produk besar, garis tipis berwarna Mauve.

## Gambar & Aset
- Logo, foto produk, video produk, dan foto campaign memakai aset asli dari user.
- Sebelum aset diterima: tampilkan placeholder berlabel "Foto produk" dengan latar Rose Blush.
- Dilarang memakai foto stok, ilustrasi AI, atau avatar inisial.
- Setiap gambar konten wajib punya alt text yang menyebut produk, warna, dan kegunaannya.

## Larangan UI (Bab 4)
- Jangan memakai gradien ungu-biru atau glow neon. Semua elemen memakai warna solid dari palet.
- Jangan menambah warna aksen di luar palet kecuali warna status.
- Jangan menyusun produk sebagai tiga kartu identik dengan ikon di atas. Gunakan grid asimetris atau foto besar.
- Jangan memakai emoji atau ikon sparkle sebagai penanda fitur. Gunakan satu set ikon garis (Lucide).
- Jangan membuat tombol yang tidak punya fungsi. Setiap tombol harus memicu aksi nyata atau dihapus.
- Jangan membuat animasi wajib. Setiap animasi punya fallback untuk pengurangan gerakan.
- Jangan hanya mendesain kondisi data lengkap. Setiap komponen punya state hover, focus, active, disabled, loading, empty, dan error.
- Jangan menampilkan gambar produk yang rusak atau kosong tanpa placeholder yang jelas.
