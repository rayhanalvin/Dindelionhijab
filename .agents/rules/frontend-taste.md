---
trigger: glob
globs: "**/*.{tsx,jsx,css,html}"
description: "Rasa desain frontend dari skill.md (design-taste-frontend), disesuaikan untuk Dindelion Hijab."
---

# Rasa Desain Frontend (dari `skill.md`)

Acuan rasa desain: `skill.md` (design-taste-frontend). Terapkan pada halaman publik dan storefront: Home, Explore, Detail Produk, Collections, Style Guide, Tentang Kami, Customer Care, dan halaman pelanggan. Untuk dashboard admin, utamakan keterbacaan dan kepadatan data; aturan "satu section per layar" tidak berlaku pada tabel admin.

## Cakupan
- Halaman publik/storefront: ikuti seluruh aturan rasa di bawah.
- Dashboard admin: jaga kepadatan data, keterbacaan, dan konsistensi; tetap patuhi palet, tipografi, radius, dan state komponen.

## House Rules (disesuaikan dari skill.md)
1. Halaman publik terasa dibuat khusus untuk Dindelion Hijab, bukan template generik. Satu sistem desain, foto produk besar, copy yang jelas.
2. Setiap visual harus benar-benar tampil, tanpa area kosong. Uji di lebar 1440, 1024, 768, dan 390.
3. Home menempatkan hero sendiri di layar pertama. Setiap section di halaman publik kurang lebih satu sampai dua layar pada desktop, tanpa judul atau foto section tetangga yang mengintip.
4. Tepi kiri dan kanan konten sejajar (pakai satu `.wrap` atau kolom grid yang sama).
5. Micro-interaction hover: kartu bertaut naik 2px, foto zoom 1.02 sampai 1.03 di dalam frame, tombol melangkah saat hover dan turun saat klik, garis bawah tergambar. Jangan memiringkan elemen, jangan memakai tab berwaktu.
6. Foto asli lebih baik daripada latar kosong. Untuk hero, produk, koleksi, dan campaign pakai aset asli. Bila belum ada, pakai placeholder berlabel "Foto produk" (PRD menang atas aturan stand-in photograph dari skill.md; dilarang memakai foto stok).
7. Ikon memakai satu set ikon garis (Lucide). Tanpa emoji. Jangan menggambar ulang logo pihak ketiga.
8. Tidak ada gerakan yang dipicu scroll di luar section moment miliknya. Tanpa parallax pada teks, tanpa scroll-jacking, tanpa elemen berkedip.
9. Semua animasi punya fallback `prefers-reduced-motion`. Carousel campaign dapat dijeda dan berhenti otomatis untuk pengguna yang memilih pengurangan gerakan.

## Checklist Sebelum Menyelesaikan Halaman Publik
- Layar pertama menyatakan apa yang dijual dan untuk siapa, dengan satu fakta nyata (home memakai headline "Style Your Every Day" dan subjudul sesuai Bab 9).
- Tepi sejajar, tidak ada scroll horizontal. Pada lebar 320px tidak ada yang keluar layar.
- Setiap kontrol minimal 44px tinggi di aplikasi HP.
- Tidak ada caption yang menjelaskan, meminta maaf, atau melabeli sebuah gambar.
- Kontras teks memenuhi WCAG AA (uji Cocoa di atas Cream dan Rose Blush).
- Fokus keyboard terlihat. Drawer dan dialog dapat ditutup dengan tombol Escape.
- Tidak ada kata pengisi (lihat `copywriting.md`) dan tidak ada kalimat stok.

## Dilarang (adaptasi bagian "Never" dari skill.md)
- Kartu, baris, atau tile yang fade-in saat scroll, atau fade-in di setiap section.
- Foto stok yang dipakai seolah produk, orang, atau tempat asli Dindelion.
- Ulasan, kutipan, pelanggan, atau angka yang dikarang.
- Warna ungu atau lavender di luar palet resmi Plum dan Mauve.
- Menyalin kode, copy, atau gambar dari situs referensi.
