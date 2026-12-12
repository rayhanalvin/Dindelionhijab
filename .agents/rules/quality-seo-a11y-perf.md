---
trigger: model_decision
description: "Aturan SEO, aksesibilitas, dan performa Dindelion Hijab (Bab 8). Baca saat menangani head metadata, sitemap, alt text, kontras, atau optimasi muat halaman."
---

# SEO, Aksesibilitas, dan Performa (Bab 8)

## SEO (Website)
- Setiap halaman publik punya title dan meta description sesuai isi halaman.
- Home: "Dindelion Hijab | Pashmina Viscose Modal Style Your Every Day" dengan deskripsi koleksi The Romantic Edit.
- Explore: "Katalog Pashmina Viscose Modal | Dindelion Hijab" dengan deskripsi filter warna dan koleksi.
- Detail produk: nama produk, warna, dan harga sebagai title; deskripsi dari material dan ukuran.
- Collections dan detail koleksi: nama koleksi dan tanggal launching.
- Style Guide, Tentang Kami, Customer Care: title dan deskripsi sesuai judul halaman.
- Open Graph (judul, deskripsi, gambar) untuk Home, detail produk, dan detail koleksi.
- Sitemap dan robots.txt dibuat otomatis dari produk dan konten Published. Halaman login, akun, checkout, dan admin diberi noindex.
- Data terstruktur Product untuk detail produk (nama, harga, ketersediaan, ulasan terverifikasi).

## Aksesibilitas
- Kontras teks minimal WCAG AA. Uji teks Cocoa di atas Cream dan Rose Blush.
- Setiap input punya label yang terlihat. Pesan error dikaitkan dengan input yang salah.
- Navigasi keyboard dengan fokus yang terlihat. Drawer dan dialog dapat ditutup dengan Escape.
- Alt text bermakna untuk setiap gambar produk dan konten (produk, warna, atau kegunaan).
- Carousel dapat dijeda dan tidak bergerak otomatis bila pengguna memilih pengurangan gerakan.
- Target sentuh minimal 44 px di aplikasi HP.

## Performa
- Gambar produk dikompres dan memakai format WebP. Ukuran dan lebar diatur agar tidak memuat gambar besar di layar kecil.
- Komponen berat (grafik dashboard, editor CMS, kalender) dimuat lazy.
- Data katalog dan konten publik di-cache dan diperbarui saat admin publish.
- Target LCP di bawah 2,5 detik pada koneksi 4G (asumsi).

## Arsitektur Layout (Bab 7)
- Layout Publik, Layout Pelanggan, Layout Explore (sidebar Product Details, Style Guide, Collections; drawer di HP), Layout Admin (collapsible sidebar 11 menu, topbar notifikasi, profil, logout), Layout Aplikasi HP (tab bawah: Home, Explore, Shopping Bag, Track Order, Akun).
- Layout pelanggan menambahkan sapaan "Hi, [username]!" dari kolom username di tabel User.
