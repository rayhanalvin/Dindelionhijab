# Dindelion Hijab (Website dan Aplikasi HP)

---

## 1. Ringkasan & Tujuan Aplikasi
- **Nama Aplikasi**: Dindelion Hijab
- **Penjelasan Singkat**: Toko online resmi Dindelion Hijab yang menjual Pashmina Viscose Modal, dilengkapi sistem manajemen bisnis terpadu (pesanan, stok, produksi, keuangan, dan konten) yang saling terhubung dalam satu data. Tersedia di website dan aplikasi HP Android dan iPhone dengan satu backend.
- **Masalah yang Diselesaikan**:
  - Pesanan dari Shopee, WhatsApp, Instagram, dan toko offline dicatat terpisah sehingga stok sering salah dan pesanan ganda.
  - Stok bisa terjual melebihi jumlah yang tersedia saat banyak pembeli checkout bersamaan.
  - Harga pokok produksi (HPP) dan laba sulit dihitung karena biaya kain, label, dan packaging tercatat di banyak tempat.
  - Pemilik harus mengisi data yang sama berulang kali di toko, laporan, dan keuangan.
  - Pelanggan butuh satu tempat untuk belanja, bayar, dan melacak pesanan dari HP.
- **Pengguna Aplikasi**:
  - Pelanggan: mencari produk, belanja, membayar, melacak pesanan, memberi ulasan, dan mengelola akun.
  - Admin: mengelola pesanan, produk, stok, produksi, pelanggan, keuangan, promosi, konten website, dan laporan dari dashboard privat.
- **Target Keberhasilan**:
  - Stok yang terjual tidak pernah melebihi stok tersedia, diuji dengan dua checkout bersamaan pada SKU yang sama (asumsi).
  - Pembayaran yang sudah lunas berubah status menjadi Paid dalam 10 detik setelah notifikasi provider diterima (asumsi).
  - Data pesanan dari website, aplikasi HP, dan input manual admin muncul di dashboard tanpa input ulang (asumsi).

---

## 2. Batasan Pembuatan Sistem (Versi Awal MVP)
### Yang Dikerjakan:
- Announcement bar, logo, dan navbar di Home.
- Carousel campaign otomatis di Home dengan transisi halus, navigasi, pagination, dan swipe.
- Headline dan CTA pada setiap slide carousel. Admin mengatur gambar, urutan, durasi, dan tautan.
- Home menampilkan featured products, collections, pilihan warna, dan keunggulan brand.
- Home menampilkan detail material, style inspiration, review, brand story, media sosial (Instagram dan TikTok @dindelionhijab), dan footer.
- Daftar dengan username unik, nama lengkap, email, WhatsApp, password, dan konfirmasi password.
- Login dengan username atau email, atau dengan Google OAuth.
- Verifikasi email, lupa password, reset password, dan validasi form.
- Pengguna Google yang pertama kali masuk wajib melengkapi username.
- Sapaan "Hi, [username]!" yang diambil dari database.
- Katalog di Explore dengan pencarian, filter kategori, warna, koleksi, harga, stok, dan pengurutan.
- Detail produk: foto dan video, nama, harga, promo, warna, SKU, stok, jumlah, material, ukuran, tekstur, draping, finishing, care instructions, packaging, review, dan related products.
- Detail produk: tombol Add to Shopping Bag dan Buy Now.
- Pemilihan warna memperbarui foto, SKU, harga, dan stok.
- Collections: foto campaign, nama, deskripsi, tanggal launching, dan produk terkait.
- Style Guide: inspirasi OOTD, tutorial hijab, rekomendasi warna dan outfit, serta Shop the Look.
- Tentang Kami: brand story, visi, misi, values, perjalanan brand, dan komitmen kualitas.
- Customer Care: WhatsApp, email, FAQ, panduan pembelian, pembayaran, pengiriman, retur, privasi, dan terms.
- Shopping Bag: foto, produk, warna, harga, jumlah, stok, checkbox, hapus, voucher, dan subtotal otomatis.
- Checkout: identitas penerima, WhatsApp, alamat lengkap, pilihan ekspedisi, ongkir, voucher, catatan, subtotal, diskon, dan total.
- Checkout memvalidasi stok dan harga, dan membuat nomor pesanan unik.
- Payment: QRIS, virtual account, transfer, dan e-wallet sesuai provider (Midtrans), webhook terverifikasi, batas pembayaran, status pembayaran, dan refund.
- Track Order: nomor pesanan, nomor resi, ekspedisi, dan timeline status Pending Payment, Paid, Processing, Packed, Shipped, Delivered, Completed, Cancelled, Return, dan Refunded.
- Integrasi shipping API untuk perhitungan ongkir dan pelacakan resi.
- Review: rating, ulasan, foto, dan feedback khusus pembeli terverifikasi (verified purchase).
- Account Menu: My Profile, My Orders, Wishlist, My Addresses, My Reviews, My Vouchers, Return & Refund, dan Logout.
- Dashboard admin privat dengan collapsible sidebar, topbar, profil, notifikasi, dan logout.
- Dashboard: KPI omzet, laba, pesanan, pelanggan, produk terjual, stok, saldo kas, margin, conversion, repeat purchase, dan sell-through.
- Dashboard: grafik penjualan, produk dan warna terlaris, status pesanan, cash flow, dan filter periode.
- Admin Orders: kelola pesanan, pembayaran, packing, pengiriman, resi, retur, refund, invoice, packing list, label pengiriman, pencarian, filter, ekspor, dan input penjualan manual dari Shopee, WhatsApp, Instagram, dan offline.
- Admin Products: CRUD produk, kategori, koleksi, warna, SKU, foto dan video, spesifikasi, HPP, harga, promo, berat, SEO, dan status Draft, Published, Coming Soon, Archived.
- Admin Inventory: stok masuk, keluar, tersedia, reserved, terjual, cacat, retur, stok minimum, SKU, batch, nilai persediaan, dan riwayat. Reservasi stok saat checkout, alokasi saat pembayaran, dan pelepasan saat kedaluwarsa. Pencegahan overselling.
- Admin Production & Suppliers: database supplier (kontak, harga, MOQ, lead time), perbandingan supplier berbobot, prototype, pengembangan produk, batch produksi, biaya, material kain, label, hangtag, packaging, dan QC. Hanya produk lolos QC yang masuk stok jual.
- Admin Customers: database pelanggan, kontak, riwayat pembelian, total transaksi, produk favorit, review, feedback, komplain, retur, dan segmentasi.
- Admin Finance: modal, pemasukan, pengeluaran, HPP Calculator, Pricing Calculator, BEP, laba rugi, cash flow, dan alokasi laba 60% reinvestasi, 20% founder, 10% cadangan, 10% marketing/R&D. HPP historis disimpan dan pencatatan ganda dicegah.
- Admin Marketing: campaign, voucher, diskon, bundling, waitlist, restock, content calendar, lookbook, dan analytics.
- Admin Website Content: CMS untuk logo, carousel, banner, homepage, produk unggulan, koleksi, Style Guide, Tentang Kami, FAQ, kontak, footer, dan kebijakan, dengan upload, preview, edit, publish, dan jadwal publikasi.
- Admin Reports: laporan penjualan, stok, produk, produksi, supplier, keuangan, pelanggan, marketing, dan KPI Balanced Scorecard, dengan filter, grafik, evaluasi, dan ekspor PDF dan Excel.
- Admin Settings: profil toko, payment, shipping, akun, keamanan, notifikasi, dan media sosial.
- Aplikasi HP Android dan iPhone (satu aplikasi untuk kedua platform) dengan data yang sama dengan website, mencakup seluruh layar pelanggan di Bab 3.
- Asumsi teknis: pelanggan di aplikasi HP dapat membuka halaman pembayaran Midtrans di dalam aplikasi (lihat Bab 10).

### Yang Tidak Dikerjakan di Versi Awal:
- Dashboard admin di aplikasi HP. Admin hanya memakai website.
- Semua fitur di luar daftar Yang Dikerjakan.

### Asumsi & Pertanyaan Terbuka:
- **Asumsi**:
  - Akun admin pertama ditetapkan dari alamat email admin di pengaturan server. Admin tambahan hanya dibuat oleh admin yang sudah ada, dan pelanggan tidak bisa mengubah perannya sendiri.
  - Pesanan yang belum dibayar dibatalkan otomatis setelah 24 jam. Stok yang dipesan dilepas kembali saat itu.
  - Pelanggan dapat mengajukan retur maksimal 7 hari setelah status Delivered. Refund dilakukan penuh per pesanan.
  - Segmen pelanggan VIP adalah pelanggan dengan total belanja minimal Rp 2.000.000. Segmen Baru adalah pelanggan dengan 1 pesanan selesai, dan Repeat adalah pelanggan dengan 2 pesanan selesai atau lebih.
  - Layanan ongkir dan pelacakan resi memakai RajaOngkir. Biaya langganan dan biaya per permintaan mengikuti paket yang Anda pilih.
  - Penjualan manual dari Shopee, WhatsApp, Instagram, dan offline dicatat admin dengan status pembayaran yang diisi admin sendiri. Tidak ada pembayaran gateway untuk jenis ini.
  - Kanal pembelian dicatat untuk setiap pesanan (Website, Aplikasi, Shopee, WhatsApp, Instagram, Offline) agar laporan penjualan per kanal bisa dibuat.
- **Pertanyaan Terbuka**:
  - Midtrans atau Xendit yang menjadi provider utama? Ide menyebut keduanya. Rancangan ini memakai Midtrans sebagai provider utama (QRIS, virtual account, transfer, dan e-wallet). Xendit hanya ditambahkan bila Anda memutuskan memakai keduanya, dan bagian Payment akan disesuaikan.
  - Mohon kirimkan logo, foto produk, video produk, foto campaign, dan gambar Style Guide dalam format file asli. Sampai file diterima, sistem memakai placeholder netral yang jelas terlihat sebagai placeholder.
  - Nomor WhatsApp resmi, email customer care, dan nama akun Instagram dan TikTok untuk footer. Data ini dipakai di Customer Care dan footer.
  - Akun Apple Developer dan akun Google Play Console dipegang oleh siapa? Keduanya dibutuhkan untuk rilis aplikasi HP.

---

## 3. Daftar Halaman & Struktur Menu

### Website
#### A. Area Publik (Tanpa Login)
- `/` (Home): announcement bar, navbar, carousel campaign, featured products, collections, pilihan warna, keunggulan brand, detail material, style inspiration, review, brand story, media sosial, dan footer.
- `/tentang-kami` (Tentang Kami): brand story, visi, misi, values, perjalanan brand, dan komitmen kualitas.
- `/explore` (Explore): katalog produk dengan sidebar Explore berisi menu Product Details, Style Guide, dan Collections. Pencarian, filter, dan pengurutan ada di halaman ini.
- `/explore/produk/[slug]` (Product Details): foto dan video, informasi produk, pemilihan warna, Add to Shopping Bag, Buy Now, review, dan related products.
- `/explore/collections` (Collections): daftar koleksi, termasuk The Romantic Edit.
- `/explore/collections/[slug]` (Detail Collection): foto campaign, nama, deskripsi, tanggal launching, dan produk terkait.
- `/explore/style-guide` (Style Guide): inspirasi OOTD, tutorial hijab, rekomendasi warna dan outfit, dan Shop the Look.
- `/customer-care` (Customer Care): WhatsApp, email, FAQ, panduan pembelian, pembayaran, pengiriman, retur, privasi, dan terms.
- `/daftar` (Daftar): form pendaftaran akun.
- `/login` (Login): login dengan username atau email, atau Google OAuth.
- `/verifikasi-email` (Verifikasi Email): pemberitahuan dan tautan verifikasi email.
- `/lupa-password` (Lupa Password): permintaan tautan reset password.
- `/reset-password` (Reset Password): form password baru dengan token.
- `/lengkapi-username` (Lengkapi Username): wajib diisi pengguna Google yang pertama kali masuk.

#### B. Area Pelanggan (Wajib Login)
- `/bag` (Shopping Bag): daftar produk di keranjang, voucher, dan subtotal.
- `/checkout` (Checkout): identitas penerima, alamat, ekspedisi, ongkir, voucher, catatan, dan total.
- `/payment/[nomorPesanan]` (Payment): instruksi dan halaman pembayaran Midtrans, serta status pembayaran.
- `/track-order` (Track Order): form pencarian nomor pesanan.
- `/track-order/[nomorPesanan]` (Detail Track Order): resi, ekspedisi, dan timeline status.
- `/akun` (Account Menu): menu akun dengan tautan ke seluruh halaman akun berikut.
- `/akun/profil` (My Profile): data profil, username, dan WhatsApp.
- `/akun/pesanan` (My Orders): daftar pesanan milik pelanggan.
- `/akun/wishlist` (Wishlist): daftar produk favorit.
- `/akun/alamat` (My Addresses): daftar alamat pengiriman.
- `/akun/ulasan` (My Reviews): daftar ulasan milik pelanggan.
- `/akun/voucher` (My Vouchers): daftar voucher yang berlaku untuk akun.
- `/akun/return-refund` (Return & Refund): daftar pengajuan retur dan status refund.
- Logout: tombol di Account Menu yang mengakhiri sesi.

#### C. Area Admin (Wajib Login Admin)
- `/admin` (Dashboard): KPI, grafik, dan filter periode.
- `/admin/orders` (Orders): daftar dan detail pesanan, input penjualan manual, retur, refund, invoice, packing list, dan label.
- `/admin/products` (Products): daftar produk dan formulir produk.
- `/admin/inventory` (Inventory): stok, batch, riwayat, dan nilai persediaan.
- `/admin/production` (Production & Suppliers): supplier, prototype, batch produksi, biaya, dan QC.
- `/admin/customers` (Customers): database pelanggan dan segmentasi.
- `/admin/finance` (Finance): modal, pemasukan, pengeluaran, kalkulator HPP dan harga, BEP, laba rugi, cash flow, dan alokasi laba.
- `/admin/marketing` (Marketing): campaign, voucher, diskon, bundling, waitlist, restock, content calendar, lookbook, dan analytics.
- `/admin/content` (Website Content): CMS untuk seluruh konten publik.
- `/admin/reports` (Reports): laporan dan ekspor PDF dan Excel.
- `/admin/settings` (Settings): profil toko, payment, shipping, akun, keamanan, notifikasi, dan media sosial.

#### D. Endpoint Sistem (Bukan Halaman)
- `/api/auth/[...nextauth]`: login, Google OAuth, dan sesi.
- `/api/webhooks/midtrans`: menerima notifikasi pembayaran dari Midtrans.

### Aplikasi HP (Android dan iPhone)
- Layar Splash: logo dan pemuatan data awal.
- Layar Home: announcement bar, carousel campaign, featured products, collections, pilihan warna, keunggulan brand, detail material, style inspiration, review, brand story, dan media sosial.
- Layar Explore: katalog dengan pencarian, filter, dan pengurutan. Menu Product Details, Style Guide, dan Collections tampil sebagai drawer.
- Layar Detail Produk: foto dan video, informasi produk, pemilihan warna, Add to Shopping Bag, Buy Now, review, dan related products.
- Layar Collections dan Detail Collection.
- Layar Style Guide: inspirasi, tutorial, dan Shop the Look.
- Layar Tentang Kami.
- Layar Customer Care: WhatsApp, email, FAQ, panduan, pembayaran, pengiriman, retur, privasi, dan terms.
- Layar Login: username atau email, dan Google.
- Layar Daftar dan Layar Verifikasi Email.
- Layar Lupa Password dan Reset Password.
- Layar Lengkapi Username.
- Layar Shopping Bag.
- Layar Checkout.
- Layar Payment: halaman pembayaran Midtrans di dalam aplikasi dan status pembayaran.
- Layar Track Order dan Detail Track Order.
- Layar Account Menu: My Profile, My Orders, Wishlist, My Addresses, My Reviews, My Vouchers, Return & Refund, dan Logout.
- Layar Form Ulasan: rating, ulasan, dan foto untuk pembelian terverifikasi.

---

## 4. Pedoman UI/UX & Design System
- **Skema Warna**: Palet dari user dengan peran berikut.
  - Latar utama: Cream `#FAF5EC`.
  - Aksen lembut dan latar kartu: Rose Blush `#EBCBD7`.
  - Warna brand utama (tombol utama, tautan aktif, fokus): Plum `#813A50`.
  - Aksen sekunder (garis bawah, hover, ikon non-utama): Mauve `#B78D9F`.
  - Teks utama: Cocoa `#594039`.
  - Skala turunan Plum: 50 `#FBF4F6`, 100 `#F3E3E9`, 200 `#EBCBD7`, 300 `#D6A9B9`, 400 `#B78D9F`, 500 `#9A6A7F`, 600 `#813A50`, 700 `#6A2E41`, 800 `#52233A`, 900 `#3D1A2B`.
  - Skala turunan Cocoa: 50 `#F7F3F1`, 300 `#A89189`, 500 `#7A625A`, 600 `#594039`, 800 `#3A2A25`.
  - Warna status (sukses, peringatan, error) memakai hijau, kuning, dan merah yang diredam agar tetap serasi dengan palet.
- **Tipografi**: Cormorant Garamond untuk heading (H1 desktop 56px, H2 40px, H3 28px) dan DM Sans untuk body (16px, line-height 1.6, maksimal 70 karakter per baris). Di aplikasi HP, H1 turun ke 36px.
- **Aturan Komponen**: Radius tombol 8px, radius kartu 16px, dan radius gambar produk 12px. Bayangan halus dan konsisten (satu tingkat saja). Tombol tanpa bayangan. Hover hanya pada elemen yang bisa diklik.
- **Nuansa & Vibe**: Fashion editorial yang romantis dan feminin, dengan ruang kosong luas, foto produk besar, dan garis tipis berwarna Mauve.
- **Gambar & Aset**: Logo, foto produk, video, dan foto campaign memakai aset asli dari user. Sebelum aset diterima, tampilkan placeholder berlabel "Foto produk" dengan latar Rose Blush. Tidak memakai foto stok, ilustrasi AI, atau avatar inisial. Setiap gambar konten wajib punya alt text yang menyebut produk, warna, dan kegunaannya.
- **Larangan UI**:
  - Jangan memakai gradien ungu-biru atau glow neon. Warna solid dari palet dipakai untuk semua elemen.
  - Jangan menambah warna aksen di luar palet kecuali warna status.
  - Jangan menyusun produk sebagai tiga kartu identik dengan ikon di atas. Gunakan grid asimetris atau foto besar.
  - Jangan memakai emoji atau ikon sparkle sebagai penanda fitur. Gunakan satu set ikon garis (Lucide).
  - Jangan membuat tombol yang tidak punya fungsi. Setiap tombol harus memicu aksi nyata atau dihapus.
  - Jangan membuat animasi wajib. Setiap animasi punya fallback untuk pengguna yang memilih pengurangan gerakan.
  - Jangan hanya mendesain kondisi data lengkap. Setiap komponen punya state hover, focus, active, disabled, loading, empty, dan error.
  - Jangan menampilkan gambar produk yang rusak atau kosong tanpa placeholder yang jelas.

---

## 5. Pembagian Hak Akses Pengguna
Aplikasi ini memiliki dua peran: Pelanggan dan Admin. Pengunjung yang belum login hanya bisa melihat konten publik dan katalog, tetapi tidak bisa bertransaksi.

| Menu / Halaman | Publik (Tanpa Login) | Pelanggan (Login) | Admin |
| :--- | :---: | :---: | :---: |
| Home, Tentang Kami, Explore, Style Guide, Collections, Customer Care | Ya | Ya | Ya |
| Daftar, Login, Verifikasi, Reset Password | Ya | Ya (sesuai kondisi akun) | Ya |
| Shopping Bag, Checkout, Payment | Tidak | Ya | Tidak |
| Track Order (pesanan milik sendiri) | Tidak | Ya | Ya |
| Account Menu (seluruh halaman akun) | Tidak | Ya | Tidak |
| Review (menulis ulasan) | Tidak | Ya (verified purchase) | Tidak |
| Dashboard dan seluruh menu admin | Tidak | Tidak | Ya |
| Edit peran pengguna | Tidak | Tidak | Ya |

---

## 6. Alur Kerja dan Fitur Utama

### A. Announcement Bar, Logo, dan Navbar
1. **Cara Kerja**: Pengunjung melihat announcement bar di atas, logo di kiri, dan navbar (Home, Tentang Kami, Explore, Customer Care, lalu Shopping Bag, Track Order, dan Account Menu setelah login). Teks announcement diatur admin di CMS.
2. **Aturan Sistem**:
   - Teks announcement maksimal 120 karakter. Bila kosong, bar tidak ditampilkan.
   - Navbar pelanggan menampilkan Shopping Bag, Track Order, dan Account Menu. Navbar publik menampilkan Daftar dan Login.
   - Di layar kecil, navbar menjadi drawer.
3. **Kriteria Penerimaan**:
   - Saat pengunjung belum login, maka navbar menampilkan Daftar dan Login.
   - Saat pelanggan login, maka navbar menampilkan Shopping Bag, Track Order, dan Account Menu.
   - Saat teks announcement kosong, maka announcement bar tidak tampil.

### B. Carousel Campaign Home
1. **Cara Kerja**: Carousel berganti otomatis sesuai durasi tiap slide. Pengunjung dapat menggeser (swipe), memakai tombol panah, atau memilih titik pagination. Setiap slide berisi gambar, headline, dan CTA yang menuju tautan.
2. **Aturan Sistem**:
   - Admin mengatur gambar, urutan, durasi (antara 3 sampai 10 detik), headline, label CTA, dan tautan.
   - Hanya slide dengan status Published dan dalam jadwal tayang yang ditampilkan.
   - Transisi berupa fade dengan durasi 600 ms.
   - Maksimal 6 slide.
3. **Kriteria Penerimaan**:
   - Saat durasi slide habis, maka slide berikutnya tampil dengan transisi fade.
   - Saat pengunjung menggeser ke kiri atau kanan di layar sentuh, maka slide berpindah.
   - Saat admin mengubah urutan, maka urutan di Home berubah pada muat berikutnya.

### C. Konten Home Lainnya
1. **Cara Kerja**: Setelah carousel, Home menampilkan berurutan: featured products, collections, pilihan warna, keunggulan brand, detail material, style inspiration, review, brand story, media sosial, dan footer. Isi setiap blok diambil dari CMS dan data produk.
2. **Aturan Sistem**:
   - Featured products hanya menampilkan produk berstatus Published yang ditandai unggulan oleh admin.
   - Pilihan warna diambil dari warna varian produk Published.
   - Review yang tampil hanya ulasan yang sudah disetujui (status tampil).
   - Media sosial menampilkan tautan Instagram @dindelionhijab dan TikTok @dindelionhijab.
3. **Kriteria Penerimaan**:
   - Saat tidak ada produk unggulan, maka blok featured products menampilkan pesan kosong dan tautan ke Explore.
   - Saat pengunjung menekan ikon Instagram atau TikTok, maka tautan terbuka di tab baru.
   - Saat admin mengubah teks brand story di CMS, maka teks di Home berubah setelah publish.

### D. Daftar dan Verifikasi Email
1. **Cara Kerja**: Pengunjung mengisi form Daftar, lalu sistem mengirim tautan verifikasi ke email. Akun dianggap aktif setelah tautan diklik.
2. **Aturan Sistem**:
   - Username 3 sampai 20 karakter, huruf kecil, angka, dan garis bawah saja, harus unik.
   - Password minimal 8 karakter, berisi huruf dan angka. Konfirmasi password harus sama.
   - Password disimpan dengan bcrypt. Tautan verifikasi berlaku 24 jam.
   - Login akun yang belum terverifikasi ditolak dengan pesan untuk memeriksa email.
3. **Kriteria Penerimaan**:
   - Saat username sudah dipakai, maka form menampilkan pesan "Username sudah digunakan" tanpa mengosongkan isian lain.
   - Saat password dan konfirmasi berbeda, maka form menampilkan pesan kesalahan di kolom konfirmasi.
   - Saat tautan verifikasi diklik dalam 24 jam, maka akun aktif dan pengguna diarahkan ke Login.

### E. Login dan Lengkapi Username Google
1. **Cara Kerja**: Pengguna memasukkan username atau email beserta password, atau memilih Login dengan Google. Pengguna Google baru diarahkan ke halaman Lengkapi Username sebelum masuk.
2. **Aturan Sistem**:
   - Login menerima username atau email. Sistem mencari keduanya di database.
   - Setelah 5 kali salah password berturut-turut, akun dikunci 15 menit.
   - Akun Google baru tanpa username wajib mengisi username unik sebelum dapat bertransaksi.
   - Sesi berbasis cookie httpOnly dan sesi berakhir setelah 30 hari tidak aktif (asumsi).
3. **Kriteria Penerimaan**:
   - Saat login berhasil, maka pengguna diarahkan ke Home dengan sapaan "Hi, [username]!".
   - Saat pengguna Google pertama kali masuk, maka halaman Lengkapi Username tampil sebelum halaman lain.
   - Saat password salah 5 kali, maka login ditolak dengan pesan akun dikunci sementara.

### F. Lupa dan Reset Password
1. **Cara Kerja**: Pengguna memasukkan email di Lupa Password. Sistem mengirim tautan reset ke email. Pengguna membuat password baru di Reset Password.
2. **Aturan Sistem**:
   - Tautan reset berlaku 60 menit dan hanya bisa dipakai sekali.
   - Pesan di layar sama untuk email terdaftar dan tidak terdaftar, agar tidak membocorkan data akun.
   - Password baru tidak boleh sama dengan password lama.
3. **Kriteria Penerimaan**:
   - Saat email tidak terdaftar, maka layar menampilkan pesan umum yang sama dengan email terdaftar.
   - Saat tautan reset sudah dipakai, maka halaman menampilkan pesan tautan tidak berlaku.
   - Saat password baru berhasil disimpan, maka sesi lama diakhiri dan pengguna diminta login.

### G. Sapaan Hi, [username]!
1. **Cara Kerja**: Setelah login, navbar menampilkan "Hi, [username]!" yang diambil dari database.
2. **Aturan Sistem**:
   - Sapaan dibaca dari kolom username di tabel User pada setiap muat halaman.
   - Sapaan tidak tampil untuk pengunjung.
3. **Kriteria Penerimaan**:
   - Saat username diubah di My Profile, maka sapaan berubah pada muat halaman berikutnya.

### H. Katalog Explore
1. **Cara Kerja**: Pengunjung membuka Explore, lalu menyaring produk dengan pencarian, kategori, warna, koleksi, rentang harga, dan ketersediaan stok. Hasil diurutkan sesuai pilihan pengurutan.
2. **Aturan Sistem**:
   - Hanya produk berstatus Published yang tampil. Coming Soon tampil dengan label dan tombol Masuk Waitlist. Draft dan Archived tidak tampil.
   - Pengurutan: terbaru, harga terendah, harga tertinggi, dan nama A sampai Z.
   - Pencarian mencocokkan nama produk, kode produk, dan nama warna.
3. **Kriteria Penerimaan**:
   - Saat filter koleksi dipilih, maka hanya produk di koleksi itu yang tampil.
   - Saat produk stok habis, maka label Habis tampil dan tombol Buy Now tidak aktif.
   - Saat hasil pencarian kosong, maka pesan kosong dan tombol Hapus Filter tampil.

### I. Detail Produk dan Pemilihan Warna
1. **Cara Kerja**: Pengunjung membuka detail produk, memilih warna, menentukan jumlah, lalu menekan Add to Shopping Bag atau Buy Now. Foto, SKU, harga, promo, dan stok berubah sesuai warna yang dipilih.
2. **Aturan Sistem**:
   - Setiap warna adalah satu SKU dengan harga, promo, dan stok sendiri.
   - Jumlah dibatasi antara 1 dan stok tersedia.
   - Buy Now dan Add to Shopping Bag hanya aktif setelah login. Pengunjung diarahkan ke Login dengan pesan jelas.
3. **Kriteria Penerimaan**:
   - Saat warna dipilih, maka foto, SKU, harga, promo, dan stok di halaman berubah sesuai warna itu.
   - Saat pengunjung menekan Add to Shopping Bag tanpa login, maka pengunjung diarahkan ke Login dan produk tidak masuk tas.
   - Saat jumlah diisi lebih dari stok, maka jumlah dibatasi ke stok tersedia dan pesan stok tampil.

### J. Collections
1. **Cara Kerja**: Pengunjung membuka daftar collections, lalu masuk ke detail koleksi untuk melihat foto campaign, deskripsi, tanggal launching, dan produk terkait.
2. **Aturan Sistem**:
   - Koleksi hanya tampil bila status Published. Koleksi dengan tanggal launching di masa depan tampil sebagai Coming Soon dengan tanggal.
   - Produk terkait mengikuti aturan status produk di Bab 6 bagian H.
3. **Kriteria Penerimaan**:
   - Saat tanggal launching belum tiba, maka koleksi menampilkan label Coming Soon dan tanggal launching.
   - Saat koleksi tidak punya produk Published, maka pesan kosong tampil.

### K. Style Guide dan Shop the Look
1. **Cara Kerja**: Pengunjung membuka Style Guide dan melihat inspirasi OOTD, tutorial hijab, dan rekomendasi warna atau outfit. Setiap inspirasi dapat menautkan produk lewat Shop the Look.
2. **Aturan Sistem**:
   - Konten Style Guide dikelola admin di CMS (judul, gambar, teks, dan daftar produk).
   - Shop the Look hanya menautkan produk Published.
3. **Kriteria Penerimaan**:
   - Saat pengunjung menekan produk di Shop the Look, maka halaman detail produk terbuka.
   - Saat konten tutorial dipublish, maka konten tampil di Style Guide.

### L. Tentang Kami
1. **Cara Kerja**: Pengunjung membaca brand story, visi, misi, values, perjalanan brand, dan komitmen kualitas yang diatur admin di CMS.
2. **Aturan Sistem**:
   - Setiap bagian diisi admin dan hanya tampil bila sudah Published.
3. **Kriteria Penerimaan**:
   - Saat admin mempublish perubahan visi, maka teks visi di halaman berubah sesuai jadwal publikasi.

### M. Customer Care
1. **Cara Kerja**: Pengunjung membuka Customer Care untuk menghubungi WhatsApp atau email, membaca FAQ, panduan pembelian, pembayaran, pengiriman, retur, privasi, dan terms.
2. **Aturan Sistem**:
   - Tombol WhatsApp membuka percakapan ke nomor resmi di Settings.
   - Tombol email membuka aplikasi email ke alamat resmi di Settings.
   - Isi FAQ, panduan, dan kebijakan diatur admin di CMS.
3. **Kriteria Penerimaan**:
   - Saat pengunjung menekan tombol WhatsApp, maka percakapan terbuka dengan nomor resmi.
   - Saat admin mengubah teks kebijakan privasi, maka perubahan tampil setelah publish.

### N. Shopping Bag
1. **Cara Kerja**: Pelanggan melihat produk yang sudah dipilih, mengubah jumlah, mencentang produk yang akan dibayar, menghapus produk, dan memasukkan voucher. Subtotal dihitung otomatis.
2. **Aturan Sistem**:
   - Hanya produk yang dicentang masuk ke subtotal dan checkout.
   - Jumlah dibatasi stok tersedia. Bila stok berkurang, jumlah otomatis diturunkan dan pelanggan diberi tahu.
   - Harga yang tampil adalah harga saat ini. Bila harga berubah, pelanggan diminta memeriksa ulang sebelum checkout.
   - Voucher divalidasi ulang di Checkout.
3. **Kriteria Penerimaan**:
   - Saat checkbox produk diubah, maka subtotal berubah sesuai produk yang dicentang.
   - Saat stok produk habis, maka produk ditandai Stok habis dan tidak ikut subtotal.
   - Saat produk dihapus, maka produk hilang dari tas dan subtotal diperbarui.

### O. Checkout dan Nomor Pesanan
1. **Cara Kerja**: Pelanggan mengisi identitas penerima, WhatsApp, alamat lengkap, memilih ekspedisi, melihat ongkir, memasukkan voucher dan catatan, lalu menekan Buat Pesanan. Sistem mengecek stok dan harga, mereservasi stok, membuat nomor pesanan unik, dan menuju Payment.
2. **Aturan Sistem**:
   - Ongkir dihitung dari kota dan kode pos tujuan melalui API ongkir. Berat total dihitung dari berat produk.
   - Voucher harus aktif, belum kedaluwarsa, memenuhi minimal belanja, dan kuota belum habis. Satu voucher hanya dipakai satu kali per akun.
   - Nomor pesanan berformat `DH-YYYYMMDD-XXXXX` (XXXXX adalah 5 karakter acak) dan wajib unik.
   - Seluruh pembuatan pesanan dan reservasi stok dilakukan dalam satu transaksi database.
   - Total = subtotal - diskon + ongkir. Nilai total tidak boleh di bawah Rp 0.
3. **Kriteria Penerimaan**:
   - Saat stok tidak cukup saat tombol ditekan, maka pesanan tidak dibuat dan pesan stok tampil untuk produk tersebut.
   - Saat harga produk berubah sejak masuk tas, maka pesanan tidak dibuat dan pelanggan diminta memeriksa harga baru.
   - Saat pesanan berhasil dibuat, maka nomor pesanan unik tampil dan pelanggan diarahkan ke Payment.

### P. Payment (Midtrans, Webhook, Batas Bayar, Refund)
1. **Cara Kerja**: Pelanggan memilih metode QRIS, virtual account, transfer bank, atau e-wallet di halaman Midtrans. Setelah membayar, Midtrans mengirim notifikasi ke webhook. Sistem memverifikasi notifikasi, mengubah status menjadi Paid, dan mengalokasikan stok.
2. **Aturan Sistem**:
   - Metode pembayaran yang tampil mengikuti kanal yang diaktifkan di Settings dan dikirim provider.
   - Setiap notifikasi webhook diverifikasi dengan signature key dari Midtrans. Notifikasi dengan signature salah ditolak dan dicatat.
   - Nominal notifikasi harus sama dengan total pesanan tersimpan. Bila tidak sama, status tidak berubah dan admin mendapat notifikasi.
   - Setiap notifikasi diproses satu kali. ID kejadian disimpan di tabel WebhookEvent, dan notifikasi ulang diabaikan.
   - Batas pembayaran 24 jam sejak pesanan dibuat. Setelah itu status menjadi Cancelled dan reservasi stok dilepas.
   - Refund dilakukan lewat API refund Midtrans dari menu Admin Orders. Status menjadi Refunded setelah refund berhasil.
3. **Kriteria Penerimaan**:
   - Saat pembayaran berhasil, maka status pesanan menjadi Paid dan stok berpindah dari reserved ke terjual.
   - Saat notifikasi webhook dengan signature salah diterima, maka status tidak berubah dan kejadian tercatat sebagai ditolak.
   - Saat batas 24 jam terlewati tanpa pembayaran, maka pesanan menjadi Cancelled dan stok reserved kembali tersedia.

### Q. Track Order
1. **Cara Kerja**: Pelanggan memasukkan nomor pesanan atau membuka pesanan dari My Orders. Halaman menampilkan nomor resi, ekspedisi, dan timeline status.
2. **Aturan Sistem**:
   - Urutan status tetap: Pending Payment, Paid, Processing, Packed, Shipped, Delivered, Completed, Cancelled, Return, Refunded.
   - Status Cancelled dan Refunded adalah status akhir. Return dapat masuk setelah Delivered.
   - Status pengiriman diambil dari API tracking ekspedisi bila tersedia. Bila tidak, admin mengisi resi secara manual.
   - Pelanggan hanya dapat melihat pesanan miliknya.
3. **Kriteria Penerimaan**:
   - Saat nomor resi diisi admin, maka nomor resi tampil di Track Order.
   - Saat pelanggan membuka pesanan milik orang lain, maka halaman menampilkan pesan tidak ditemukan.
   - Saat status Shipped, maka timeline menandai langkah Shipped sebagai selesai.

### R. Review
1. **Cara Kerja**: Pelanggan menulis ulasan dari My Orders setelah pesanan Completed. Ulasan dapat menyertakan rating, teks, dan foto.
2. **Aturan Sistem**:
   - Ulasan hanya bisa dibuat untuk item di pesanan Completed milik pelanggan (verified purchase).
   - Satu item pesanan hanya dapat diulas satu kali.
   - Rating wajib antara 1 sampai 5. Foto maksimal 3 berukuran sampai 5 MB per foto.
   - Ulasan tampil di halaman produk setelah disetujui admin.
3. **Kriteria Penerimaan**:
   - Saat pelanggan mencoba mengulas item pesanan yang belum Completed, maka tombol ulasan tidak tampil.
   - Saat ulasan kedua untuk item yang sama dikirim, maka sistem menolak dengan pesan sudah pernah diulas.
   - Saat admin menyetujui ulasan, maka ulasan tampil di halaman produk dengan label verified purchase.

### S. Account Menu
1. **Cara Kerja**: Pelanggan membuka Account Menu lalu memilih My Profile, My Orders, Wishlist, My Addresses, My Reviews, My Vouchers, Return & Refund, atau Logout.
2. **Aturan Sistem**:
   - My Profile mengubah nama lengkap, WhatsApp, dan password. Username hanya dapat diubah satu kali (asumsi).
   - My Addresses menyimpan beberapa alamat dan satu alamat utama.
   - Wishlist menyimpan produk dan dapat dihapus pelanggan.
   - My Vouchers menampilkan voucher yang berlaku untuk akun (voucher publik aktif atau voucher khusus untuk akun) beserta masa berlaku.
   - Return & Refund menampilkan pengajuan retur dan status refund.
   - Logout mengakhiri sesi di perangkat tersebut.
3. **Kriteria Penerimaan**:
   - Saat pelanggan menghapus produk dari Wishlist, maka produk hilang dari daftar.
   - Saat alamat utama diganti, maka alamat lama tidak lagi menjadi utama.
   - Saat Logout ditekan, maka sesi berakhir dan pelanggan diarahkan ke Home sebagai pengunjung.

### T. Dashboard Admin
1. **Cara Kerja**: Admin login, lalu melihat dashboard dengan KPI, grafik, status pesanan, cash flow, produk dan warna terlaris, serta notifikasi di topbar. Filter periode mengubah seluruh angka dan grafik.
2. **Aturan Sistem**:
   - KPI: omzet (total pesanan Paid dan selesai), laba (omzet dikurangi HPP dan biaya), jumlah pesanan, jumlah pelanggan, produk terjual, stok tersedia, dan saldo kas.
   - Margin = laba dibagi omzet. Conversion = pesanan Paid dibagi jumlah checkout dimulai (asumsi). Repeat purchase = pelanggan dengan 2 pesanan Completed atau lebih dibagi pelanggan yang pernah membeli. Sell-through = unit terjual dibagi total unit batch yang masuk stok jual.
   - Periode filter: hari ini, 7 hari, 30 hari, bulan ini, dan rentang kustom.
   - Notifikasi topbar menampilkan pesanan baru, webhook gagal, stok minimum, dan komplain.
   - Sidebar dapat diciutkan (collapsible). Logout mengakhiri sesi admin.
3. **Kriteria Penerimaan**:
   - Saat filter periode diubah, maka KPI dan grafik ikut berubah.
   - Saat stok produk di bawah minimum, maka notifikasi stok minimum muncul di topbar.
   - Saat sidebar diciutkan, maka hanya ikon menu yang tampil.

### U. Admin Orders
1. **Cara Kerja**: Admin melihat daftar pesanan, membuka detail, memproses pembayaran, packing, mengisi resi, mencetak invoice, packing list, dan label, menangani retur dan refund, atau menambah pesanan manual.
2. **Aturan Sistem**:
   - Perpindahan status hanya mengikuti urutan Bab 6 bagian Q. Admin tidak dapat melompati status.
   - Pesanan manual memilih kanal Shopee, WhatsApp, Instagram, atau Offline, lalu mengisi item, jumlah, harga, dan pembayaran. Stok dikurangi saat pesanan manual disimpan sebagai Paid.
   - Retur disetujui admin lalu diproses ke refund. Refund hanya bisa dilakukan untuk pesanan Paid atau Return.
   - Pencarian dan filter berdasarkan nomor pesanan, status, kanal, dan tanggal. Ekspor daftar pesanan ke Excel.
3. **Kriteria Penerimaan**:
   - Saat admin mengubah status dari Paid langsung ke Shipped, maka sistem menolak dengan pesan urutan status.
   - Saat pesanan manual disimpan, maka stok item berkurang sekali dan muncul di dashboard tanpa input ulang.
   - Saat refund berhasil, maka status menjadi Refunded dan jejak perubahan tercatat di audit log.

### V. Admin Products
1. **Cara Kerja**: Admin membuat atau mengubah produk, mengisi kategori, koleksi, warna dengan SKU, foto dan video, spesifikasi, HPP, harga, promo, berat, dan SEO, lalu mengatur status.
2. **Aturan Sistem**:
   - SKU berformat `DH-[KODE PRODUK]-[KODE WARNA]-[UKURAN]`. Contoh: `DH-PVM-DRS-STD`. SKU wajib unik.
   - Harga jual wajib lebih besar dari 0. Promo harus lebih kecil dari harga normal.
   - Status: Draft (tidak tampil), Published (tampil di website dan aplikasi), Coming Soon (tampil dengan label dan waitlist), Archived (tidak tampil, data tersimpan).
   - Produk Published wajib punya minimal satu warna dan satu foto.
   - Perubahan HPP tidak mengubah HPP historis di pesanan yang sudah ada.
3. **Kriteria Penerimaan**:
   - Saat admin menyimpan produk tanpa foto, maka sistem menolak publish dan menampilkan pesan foto wajib diisi.
   - Saat SKU sudah dipakai, maka sistem menolak simpan dengan pesan SKU sudah digunakan.
   - Saat produk diarsipkan, maka produk hilang dari katalog tetapi tetap ada di riwayat pesanan.

### W. Admin Inventory
1. **Cara Kerja**: Admin melihat stok per SKU dan batch, mencatat stok masuk dari produksi, stok keluar, cacat, dan retur. Sistem otomatis mengurangi stok saat checkout, pembayaran, dan kedaluwarsa.
2. **Aturan Sistem**:
   - Stok tersedia = stok siap jual - reserved.
   - Reservasi dibuat saat pesanan dibuat. Reservasi berubah menjadi terjual saat pembayaran Paid. Reservasi dilepas saat pesanan Cancelled atau kedaluwarsa.
   - Setiap pergerakan stok dicatat di StockMovement dengan referensi pesanan atau batch. Pencatatan yang sama tidak dapat masuk dua kali.
   - Stok minimum diatur per SKU. Stok di bawah minimum memicu notifikasi.
   - Stok masuk hanya dari batch produksi yang lolos QC (lihat bagian X).
3. **Kriteria Penerimaan**:
   - Saat dua pelanggan checkout bersamaan untuk stok terakhir, maka hanya satu pesanan berhasil dan yang lain menerima pesan stok habis.
   - Saat pesanan kedaluwarsa, maka reserved turun dan stok tersedia bertambah dengan catatan pelepasan di riwayat.
   - Saat admin mencoba menambah stok dari batch yang belum lolos QC, maka sistem menolak.

### X. Admin Production dan Suppliers
1. **Cara Kerja**: Admin mengelola supplier, membandingkan supplier, membuat prototype, mencatat batch produksi dan biayanya, lalu mencatat hasil QC. Hanya hasil QC yang lolos masuk stok jual.
2. **Aturan Sistem**:
   - Perbandingan supplier memakai skor berbobot: harga 40%, lead time 20%, MOQ 15%, dan kualitas hasil QC sebelumnya 25% (asumsi). Skor 1 sampai 5 per kriteria.
   - Biaya batch terdiri dari material kain, label, hangtag, packaging, dan biaya lain. Total biaya dibagi jumlah produksi menjadi HPP per unit.
   - Status batch: Prototype, Produksi, QC, Selesai.
   - Jumlah lolos QC tidak boleh lebih dari jumlah diterima.
3. **Kriteria Penerimaan**:
   - Saat QC mencatat 10 unit lolos dari 12 unit diterima, maka hanya 10 unit masuk stok jual dan 2 unit masuk catatan cacat.
   - Saat admin menghitung skor supplier, maka urutan supplier berubah sesuai bobot.
   - Saat batch selesai, maka HPP per unit tersimpan di HPP historis.

### Y. Admin Customers
1. **Cara Kerja**: Admin melihat database pelanggan dengan kontak, riwayat pembelian, total transaksi, produk favorit, review, feedback, komplain, retur, dan segmen.
2. **Aturan Sistem**:
   - Segmen: VIP (total belanja minimal Rp 2.000.000), Repeat (2 pesanan Completed atau lebih), dan Baru (lainnya).
   - Feedback dan komplain dicatat admin dari pesan pelanggan. Data pelanggan hanya dapat dilihat admin dan tidak diekspor tanpa jejak di audit log.
3. **Kriteria Penerimaan**:
   - Saat pelanggan mencapai total belanja Rp 2.000.000, maka segmen berubah menjadi VIP pada perhitungan berikutnya.
   - Saat admin membuka profil pelanggan, maka riwayat pesanan dan retur tampil lengkap.

### Z. Admin Finance
1. **Cara Kerja**: Admin mencatat modal, pemasukan, dan pengeluaran. Sistem menghitung HPP, harga jual, BEP, laba rugi, cash flow, dan alokasi laba.
2. **Aturan Sistem**:
   - Pemasukan dari pesanan Paid dicatat otomatis. Admin tidak mengisi pemasukan yang sama dua kali.
   - HPP Calculator menghitung HPP per unit dari biaya batch. Pricing Calculator menghitung harga jual dari HPP dan target margin.
   - BEP = biaya tetap dibagi margin kontribusi per unit.
   - Alokasi laba bersih per periode: 60% reinvestasi, 20% founder, 10% cadangan, 10% marketing/R&D. Hasil alokasi per bulan disimpan sekali dan tidak dihitung ulang dobel.
   - HPP historis tersimpan per SKU per batch.
3. **Kriteria Penerimaan**:
   - Saat laba bersih bulan tertentu Rp 10.000.000, maka alokasi menjadi Rp 6.000.000, Rp 2.000.000, Rp 1.000.000, dan Rp 1.000.000.
   - Saat admin mencoba mencatat ulang batch yang sama sebagai pengeluaran, maka sistem menolak dengan pesan duplikat.
   - Saat HPP produk diubah, maka pesanan lama tetap memakai HPP saat pesanan dibuat.

### AA. Admin Marketing
1. **Cara Kerja**: Admin membuat campaign, voucher, diskon, bundling, waitlist, dan restock, lalu mengelola content calendar dan lookbook. Analytics menampilkan angka dari data pesanan.
2. **Aturan Sistem**:
   - Voucher: kode unik, tipe persen atau nominal, minimal belanja, periode, kuota, dan pilihan publik atau khusus akun.
   - Diskon dan bundling berlaku pada produk tertentu dalam periode tertentu.
   - Waitlist: pengunjung memasukkan email pada produk Coming Soon. Saat restock, sistem mengirim email ke daftar waitlist sekali.
   - Analytics hanya menampilkan jumlah pesanan dan omzet per campaign atau voucher, bukan angka dari layanan luar.
3. **Kriteria Penerimaan**:
   - Saat voucher kuotanya habis, maka voucher ditolak saat checkout dengan pesan kuota habis.
   - Saat produk Coming Soon di-restock, maka email waitlist terkirim satu kali per email.
   - Saat campaign berakhir, maka diskon campaign tidak lagi diterapkan.

### AB. Admin Website Content (CMS)
1. **Cara Kerja**: Admin mengunggah logo, slide carousel, banner, homepage, produk unggulan, koleksi, Style Guide, Tentang Kami, FAQ, kontak, footer, dan kebijakan. Admin melihat pratinjau, mengedit, mempublish, atau menjadwalkan publikasi.
2. **Aturan Sistem**:
   - Setiap konten punya status Draft, Published, dan jadwal publikasi.
   - Pratinjau menampilkan konten sebelum dipublish.
   - Unggahan gambar hanya jenis JPG, PNG, dan WebP dengan ukuran maksimal 5 MB.
   - Perubahan konten yang sudah publish tercatat di audit log.
3. **Kriteria Penerimaan**:
   - Saat admin menjadwalkan publikasi pukul 09.00, maka konten tampil di website sejak pukul 09.00.
   - Saat admin mengunggah file PDF di kolom gambar, maka sistem menolak dengan pesan format tidak didukung.
   - Saat konten masih Draft, maka konten tidak tampil di website.

### AC. Admin Reports
1. **Cara Kerja**: Admin memilih jenis laporan dan periode, melihat tabel dan grafik, lalu mengunduh PDF atau Excel.
2. **Aturan Sistem**:
   - Jenis laporan: penjualan, stok, produk, produksi, supplier, keuangan, pelanggan, marketing, dan KPI Balanced Scorecard.
   - Laporan dihitung dari data yang sama dengan dashboard dan Finance.
   - KPI Balanced Scorecard mengelompokkan ukuran menjadi empat perspektif: keuangan, pelanggan, proses internal, dan pembelajaran.
3. **Kriteria Penerimaan**:
   - Saat admin mengunduh laporan penjualan Excel, maka angka total sama dengan dashboard untuk periode yang sama.
   - Saat periode diubah, maka tabel dan grafik berubah.

### AD. Admin Settings
1. **Cara Kerja**: Admin mengisi profil toko, memilih payment dan shipping, mengatur akun, keamanan, notifikasi, dan media sosial.
2. **Aturan Sistem**:
   - Profil toko: nama, alamat, nomor WhatsApp, dan email resmi.
   - Payment: kanal yang aktif. Kunci rahasia tidak ditampilkan kembali setelah disimpan.
   - Shipping: ekspedisi yang diizinkan dan asal pengiriman.
   - Keamanan: perubahan password admin wajib memasukkan password lama.
   - Notifikasi: email untuk pesanan baru dan webhook gagal.
3. **Kriteria Penerimaan**:
   - Saat admin mematikan satu kanal pembayaran, maka kanal itu tidak tampil di halaman Payment.
   - Saat password admin diubah dengan password lama yang salah, maka perubahan ditolak.

---

## 7. Alur Navigasi & Arsitektur Layout

### Arsitektur Layout (Persisten)
- **Layout Publik**: Announcement bar di atas, navbar (logo, Home, Tentang Kami, Explore, Customer Care, Daftar, Login), konten, dan footer (media sosial dan tautan Customer Care). Dipakai oleh seluruh halaman publik.
- **Layout Pelanggan**: Sama seperti Layout Publik, dengan navbar tambahan Shopping Bag, Track Order, dan Account Menu, serta sapaan "Hi, [username]!".
- **Layout Explore**: Sidebar Explore (Product Details, Style Guide, Collections) dengan animasi halus. Di HP, sidebar menjadi drawer.
- **Layout Admin**: Collapsible sidebar berisi 11 menu admin, topbar berisi notifikasi, profil, dan logout. Layout ini hanya untuk area admin.
- **Layout Aplikasi HP**: Tab bawah (Home, Explore, Shopping Bag, Track Order, Akun) dengan header berisi logo dan ikon Shopping Bag.

### Bagan Alur (Flowchart)
```mermaid
flowchart TD
    A[Pengunjung] --> B[Home]
    B --> C[Explore]
    C --> D[Detail Produk]
    D --> E{Sudah login?}
    E -- Belum --> F[Login atau Daftar]
    F --> G[Verifikasi Email]
    F --> H[Login Google dan Lengkapi Username]
    E -- Sudah --> I[Shopping Bag]
    G --> I
    H --> I
    I --> J[Checkout]
    J --> K[Payment Midtrans]
    K --> L{Webhook terverifikasi?}
    L -- Ya --> M[Paid dan alokasi stok]
    L -- Tidak --> N[Pending Payment]
    N --> O[Dibatalkan setelah 24 jam]
    M --> P[Processing dan Packed]
    P --> Q[Shipped dan Delivered]
    Q --> R[Completed dan Review]
    Q --> S[Return dan Refund]
```

---

## 8. Kebutuhan Non-Fungsional (SEO, Keamanan, & Performa)
- **SEO (Website)**: Setiap halaman publik punya title dan meta description yang sesuai isi halaman.
  - Home: "Dindelion Hijab | Pashmina Viscose Modal Style Your Every Day" dengan deskripsi tentang koleksi The Romantic Edit.
  - Explore: "Katalog Pashmina Viscose Modal | Dindelion Hijab" dengan deskripsi filter warna dan koleksi.
  - Detail produk: nama produk, warna, dan harga sebagai title, dengan deskripsi dari material dan ukuran produk tersebut.
  - Collections dan detail koleksi: nama koleksi dan tanggal launching.
  - Style Guide, Tentang Kami, dan Customer Care: title dan deskripsi sesuai judul halaman.
  - Open Graph (judul, deskripsi, dan gambar) untuk Home, detail produk, dan detail koleksi agar tampil rapi saat dibagikan.
  - Sitemap dan robots.txt dibuat otomatis dari produk dan konten Published. Halaman login, akun, checkout, dan admin diberi noindex.
  - Data terstruktur Product untuk detail produk (nama, harga, ketersediaan, dan ulasan terverifikasi).
- **Keamanan**:
  - Validasi input dilakukan di server (Zod) untuk semua form dan endpoint API.
  - Password disimpan dengan bcrypt. Sesi memakai cookie httpOnly, secure, dan SameSite=Lax.
  - Setiap endpoint admin memeriksa peran di server. Akses halaman admin tanpa peran admin dialihkan ke Login.
  - Seluruh query database memakai Prisma dengan parameter. Input dibersihkan dari HTML pada ulasan dan catatan.
  - Unggahan file dicek jenis dan ukurannya di server. File diberi nama acak.
  - Audit log mencatat perubahan harga, stok, status pesanan, refund, peran, dan konfigurasi pembayaran.
  - Data pribadi (WhatsApp, alamat, email) hanya ditampilkan kepada pemilik akun dan admin.
- **Larangan Keamanan Palsu**:
  - Jangan memeriksa hak akses, harga, stok, atau status pesanan hanya di browser atau aplikasi HP. Pemeriksaan selalu dilakukan di server dan database.
  - Jangan menaruh kunci rahasia (server key Midtrans, API key ongkir, secret Google, AUTH_SECRET, token Blob) di kode frontend, aplikasi HP, atau repo. Kunci hanya ada di variabel lingkungan server.
  - Jangan menerima notifikasi pembayaran tanpa verifikasi signature dan pencocokan nominal.
  - Jangan membiarkan pelanggan mengubah perannya atau harga produk dari browser.
  - Jangan menulis klaim mutlak seperti "tidak bisa dibobol" atau "100% aman". Perlindungan yang ada disebut beserta batasnya.
  - Jangan menyimpan password atau token reset dalam teks biasa.
- **Aksesibilitas**:
  - Kontras teks minimal WCAG AA. Teks Cocoa di atas Cream dan Rose Blush harus diuji.
  - Setiap input punya label yang terlihat. Pesan error dikaitkan dengan input yang salah.
  - Navigasi keyboard dengan fokus yang terlihat di website. Drawer dan dialog dapat ditutup dengan tombol Escape.
  - Alt text bermakna untuk setiap gambar produk dan konten, menyebut produk, warna, atau kegunaan.
  - Carousel dapat dijeda dan tidak bergerak otomatis bila pengguna memilih pengurangan gerakan.
  - Target sentuh minimal 44 px di aplikasi HP.
- **Performa**:
  - Gambar produk dikompres dan memakai format WebP. Ukuran dan lebar diatur agar tidak memuat gambar besar di layar kecil.
  - Komponen berat (grafik dashboard, editor CMS, dan kalender) dimuat secara lazy.
  - Data katalog dan konten publik di-cache dan diperbarui saat admin publish.
  - Target Largest Contentful Paint di bawah 2,5 detik pada koneksi 4G (asumsi).
- **Risiko & Perlindungan Data**:
  - Risiko: data pribadi pelanggan (nama, WhatsApp, alamat) dan data keuangan toko tersimpan di database. Perlindungan: akses berbasis peran, sesi aman, enkripsi koneksi, dan audit log.
  - Risiko: form publik (daftar, ulasan, feedback, waitlist) dapat disalahgunakan untuk spam. Perlindungan: batas percobaan per alamat IP di tabel RateLimit, validasi panjang input, dan verifikasi email.
  - Risiko: webhook palsu dapat mengubah status pesanan. Perlindungan: verifikasi signature, pencocokan nominal, dan idempotensi.
  - Risiko: kehilangan data. Perlindungan: cadangan harian terenkripsi ke penyimpanan privat dan prosedur pemulihan yang diuji.

---

## 9. Panduan Bahasa, Copywriting, & Data Dummy
- **Gaya Bahasa**: Hangat, elegan, dan membumi. Menggunakan kata "Kamu" untuk pelanggan dan "Kami" untuk brand. Kalimat pendek, bersih, dan tidak berlebihan.
- **Larangan Copywriting**:
  - Jangan memakai kata pengisi seperti "Revolusioner", "Seamless", "Unlock", "Elevate", "Tingkatkan", "Kelas dunia", atau "Canggih".
  - Jangan memakai tanda hubung panjang (em-dash atau en-dash) di teks UI.
  - Jangan memakai angka palsu yang terlihat presisi seperti "99,9%" atau "10.000+ pelanggan". Angka di halaman publik hanya dari data asli.
  - Jangan membuat testimoni karangan, logo "Dipercaya oleh" tanpa kerja sama nyata, atau statistik pelanggan fiktif.
  - Jangan memakai judul clickbait seperti "Wajib Coba!" atau "Diskon Gila-gilaan" yang tidak sesuai dengan promo nyata.
- **Contoh Teks Kunci**:
  - Headline Home: "Style Your Every Day" (tagline resmi). Subjudul: "Pashmina Viscose Modal untuk harimu. Koleksi The Romantic Edit sudah tersedia."
  - Tombol utama Home: "Lihat Koleksi".
  - Tombol Add to Shopping Bag: "Tambah ke Tas".
  - Tombol Buy Now: "Beli Sekarang".
  - Pesan stok habis: "Stok warna ini habis. Pilih warna lain atau masuk waitlist."
  - Pesan wajib login: "Masuk dulu untuk menambahkan produk ke tas belanja."
  - Pesan kosong Shopping Bag: "Tas belanjamu masih kosong. Yuk, jelajahi koleksi di Explore."
  - Pesan sukses checkout: "Pesanan {nomor} sudah dibuat. Selesaikan pembayaran sebelum 24 jam."
  - Pesan error webhook (ke admin): "Notifikasi pembayaran {nomor} ditolak karena tanda tangan tidak cocok."
  - Pesan verifikasi: "Kami sudah mengirim tautan verifikasi ke {email}. Tautan berlaku 24 jam."
- **Instruksi Data Dummy**: Dilarang memakai Lorem Ipsum. Halaman produksi menggunakan data asli yang diisi admin. Untuk uji sebelum rilis, gunakan data uji yang jelas palsu dan dihapus sebelum deploy. Contoh data uji:
  - Produk: "Pashmina Viscose Modal (uji)", kode PVM, harga Rp 129.000.
  - Warna: "Dusty Rose" (DRS, #EBCBD7), "Mocha Latte" (MCL, #594039).
  - Nomor WhatsApp uji: 0800XXXXXXXX. Email uji: uji@contoh.test.
  - Nomor identitas dan rekening uji: 3201XXXXXXXXXXXX dan 1234XXXXXXXX.
  - Nama penerima uji: "Rania Putri (uji)", kota uji: Bandung, kode pos 40111.

---

## 10. Fondasi Teknis (Untuk Tim Pengembang / Programmer & AI)
- **Bahasa & Framework**:
  - Website: Next.js (App Router) dengan TypeScript. Versi mengikuti versi stabil terbaru Next.js.
  - Backend: Route Handlers Next.js dan Server Actions untuk seluruh API. Satu backend dipakai website dan aplikasi HP.
  - Aplikasi HP: Expo (React Native) dengan TypeScript dan Expo Router. Alasan: satu bahasa dengan Next.js dan menghasilkan APK, AAB, dan IPA dari satu basis kode.
  - Database: Neon DB PostgreSQL dengan Prisma ORM, sesuai pilihan user.
- **Tampilan Antarmuka (UI)**:
  - Website: Tailwind CSS dengan komponen buatan sendiri, ikon Lucide, dan grafik Recharts.
  - Aplikasi HP: NativeWind (Tailwind untuk React Native), ikon Lucide, dan expo-font untuk Cormorant Garamond dan DM Sans.
- **Autentikasi**: Auth.js (NextAuth v5) dengan Credentials (username atau email, password bcrypt) dan Google OAuth. Sesi berbasis cookie httpOnly. Verifikasi email dan reset password memakai token di tabel VerificationToken. Aplikasi HP login melalui endpoint `/api/mobile/login` dan Google melalui browser, lalu token akses disimpan di SecureStore. Token berlaku 30 hari dan dapat dicabut.
- **Database**: Neon DB PostgreSQL dengan Prisma ORM. Koneksi memakai pooler Neon. Migrasi dilakukan dengan `prisma migrate`.
- **Larangan Kode**:
  - Jangan membuat abstraksi atau file pembantu untuk satu pemakaian. Kode ditulis langsung di tempat dipakai.
  - Jangan menambah library bila fitur bisa dibuat dengan bawaan stack. Library hanya untuk kebutuhan nyata (grafik, PDF, Excel, email, dan ikon).
  - Jangan meninggalkan TODO, kode mati, data mock di jalur produksi, console.log debug, atau fungsi palsu yang selalu berhasil.
  - Jangan menelan error (try/catch kosong). Error ditampilkan jelas ke pengguna dan dicatat di log server.
  - Jangan memakai tipe longgar (any) atau mematikan aturan lint dan typecheck.
  - Jangan menulis komentar yang hanya mengulang isi kode. Komentar hanya untuk alasan bisnis.
  - Jangan menyalin blok logika yang sama di banyak tempat. Logika bersama dibuat satu fungsi (misal: hitung total, validasi stok, dan transisi status).
- **Keputusan Teknis**:
  - Penyimpanan objek (gambar, video, unggahan, dan cadangan): Vercel Blob dengan akses privat untuk dokumen dan cadangan, dan akses publik untuk gambar katalog. Alasan: terintegrasi dengan Vercel dan memiliki paket gratis untuk skala awal.
  - Email (verifikasi, reset, notifikasi): Resend. Alasan: API sederhana dan paket gratis untuk volume awal.
  - Ongkir dan pelacakan resi: RajaOngkir melalui server. Alasan: API ongkir Indonesia dengan cakupan kecamatan dan pelacakan resi.
  - Pembayaran: Midtrans Snap untuk QRIS, virtual account, transfer, dan e-wallet. Notifikasi dicek dengan SHA512 dari order_id, status_code, gross_amount, dan server key. Refund memakai API refund Midtrans.
  - Rate limit: tabel RateLimit di Neon, bukan layanan luar, agar tidak menambah biaya.
  - Cadangan harian: cron Vercel (paket Hobby hanya mendukung cron harian) mengekspor data penting ke Vercel Blob privat. Pesanan yang kedaluwarsa juga diproses saat halaman dimuat dan dari webhook expire, sehingga tidak bergantung pada cron per menit.
  - PDF dengan @react-pdf/renderer dan Excel dengan exceljs. Alasan: berjalan di server tanpa layanan luar.
  - Rilis aplikasi HP: EAS Build untuk menghasilkan APK, AAB, dan IPA.
  - Pengujian: Vitest untuk logika bisnis (stok, harga, status, dan alokasi laba) dan Playwright untuk alur utama di website. Pengujian sebelum deployment Vercel.
  - Zona waktu tampilan: Asia/Jakarta. Semua nilai uang disimpan sebagai integer Rupiah tanpa desimal.

### Struktur Skema Database Nyata
```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}

enum Role {
  PELANGGAN
  ADMIN
}

enum ProductStatus {
  DRAFT
  PUBLISHED
  COMING_SOON
  ARCHIVED
}

enum OrderStatus {
  PENDING_PAYMENT
  PAID
  PROCESSING
  PACKED
  SHIPPED
  DELIVERED
  COMPLETED
  CANCELLED
  RETURN
  REFUNDED
}

enum PaymentStatus {
  PENDING
  SETTLEMENT
  EXPIRED
  FAILED
  REFUNDED
}

enum ChannelType {
  WEBSITE
  APLIKASI
  SHOPEE
  WHATSAPP
  INSTAGRAM
  OFFLINE
}

enum StockMoveType {
  MASUK
  KELUAR
  RESERVASI
  LEPAS_RESERVASI
  ALOKASI_TERJUAL
  CACAT
  RETUR
}

enum QcStatus {
  MENUNGGU
  LOLOS
  GAGAL
}

enum BatchStatus {
  PROTOTYPE
  PRODUKSI
  QC
  SELESAI
}

enum ReturnStatus {
  DIAJUKAN
  DISETUJUI
  DITOLAK
  SELESAI
}

enum VoucherType {
  PERSEN
  NOMINAL
}

enum VoucherScope {
  PUBLIK
  AKUN_TERTENTU
}

model User {
  id            String    @id @default(cuid())
  username      String?   @unique
  name          String
  email         String    @unique
  whatsapp      String?
  emailVerified DateTime?
  passwordHash  String?
  role          Role      @default(PELANGGAN)
  image         String?
  failedLogin   Int       @default(0)
  lockedUntil   DateTime?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  accounts      Account[]
  addresses     Address[]
  orders        Order[]
  bagItems      BagItem[]
  wishlist      WishlistItem[]
  reviews       Review[]
  voucherAssign VoucherAssignment[]
}

model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String? @db.Text
  access_token      String? @db.Text
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String? @db.Text
  session_state     String?
  user              User    @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
}

model VerificationToken {
  identifier String
  token      String   @unique
  expires    DateTime

  @@unique([identifier, token])
}

model RateLimit {
  key     String   @id
  count   Int      @default(0)
  resetAt DateTime
}

model Address {
  id            String  @id @default(cuid())
  userId        String
  label         String
  recipientName String
  whatsapp      String
  province      String
  city          String
  district      String
  postalCode    String
  fullAddress   String  @db.Text
  cityCode      Int?
  isDefault     Boolean @default(false)
  user          User    @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model Category {
  id       String    @id @default(cuid())
  name     String
  slug     String    @unique
  products Product[]
}

model Collection {
  id          String        @id @default(cuid())
  name        String
  slug        String        @unique
  description String        @db.Text
  heroImage   String
  launchDate  DateTime?
  status      ProductStatus @default(DRAFT)
  products    Product[]
}

model Product {
  id              String        @id @default(cuid())
  code            String        @unique
  name            String
  slug            String        @unique
  description     String        @db.Text
  material        String
  size            String
  texture         String
  draping         String
  finishing       String
  careInstructions String       @db.Text
  packaging       String
  weightGram      Int
  basePrice       Int
  promoPrice      Int?
  isFeatured      Boolean       @default(false)
  status          ProductStatus @default(DRAFT)
  seoTitle        String?
  seoDescription  String?
  categoryId      String?
  collectionId    String?
  category        Category?     @relation(fields: [categoryId], references: [id])
  collection      Collection?   @relation(fields: [collectionId], references: [id])
  variants        Variant[]
  media           Media[]
  wishlist        WishlistItem[]
  reviews         Review[]
  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt
}

model Variant {
  id          String   @id @default(cuid())
  productId   String
  colorName   String
  colorHex    String
  sku         String   @unique
  price       Int
  promoPrice  Int?
  stokSiap    Int      @default(0)
  reserved    Int      @default(0)
  terjual     Int      @default(0)
  cacat       Int      @default(0)
  minimum     Int      @default(5)
  product     Product  @relation(fields: [productId], references: [id], onDelete: Cascade)
  media       Media[]
  hpp         HppSnapshot[]
  stockMoves  StockMovement[]
  waitlist    WaitlistEntry[]
  bagItems    BagItem[]
  orderItems  OrderItem[]
}

model Media {
  id        String  @id @default(cuid())
  productId String
  variantId String?
  url       String
  type      String
  altText   String
  sortOrder Int     @default(0)
  product   Product @relation(fields: [productId], references: [id], onDelete: Cascade)
  variant   Variant? @relation(fields: [variantId], references: [id], onDelete: Cascade)
}

model BagItem {
  id        String  @id @default(cuid())
  userId    String
  variantId String
  qty       Int
  selected  Boolean @default(true)
  user      User    @relation(fields: [userId], references: [id], onDelete: Cascade)
  variant   Variant @relation(fields: [variantId], references: [id], onDelete: Cascade)

  @@unique([userId, variantId])
}

model WishlistItem {
  id        String  @id @default(cuid())
  userId    String
  productId String
  user      User    @relation(fields: [userId], references: [id], onDelete: Cascade)
  product   Product @relation(fields: [productId], references: [id], onDelete: Cascade)

  @@unique([userId, productId])
}

model Order {
  id            String      @id @default(cuid())
  orderNumber   String      @unique
  userId        String?
  channel       ChannelType @default(WEBSITE)
  status        OrderStatus @default(PENDING_PAYMENT)
  subtotal      Int
  discount      Int         @default(0)
  shippingFee   Int         @default(0)
  total         Int
  recipientName String
  whatsapp      String
  fullAddress   String      @db.Text
  city          String
  province      String
  postalCode    String
  courier       String?
  courierService String?
  note          String?
  voucherCode   String?
  paymentDueAt  DateTime?
  paidAt        DateTime?
  shippedAt     DateTime?
  deliveredAt   DateTime?
  completedAt   DateTime?
  createdAt     DateTime    @default(now())
  updatedAt     DateTime    @updatedAt
  user          User?       @relation(fields: [userId], references: [id])
  items         OrderItem[]
  payments      Payment[]
  shipment      Shipment?
  returns       ReturnRequest[]
  refunds       Refund[]
}

model OrderItem {
  id           String  @id @default(cuid())
  orderId      String
  variantId    String
  productName  String
  colorName    String
  sku          String
  unitPrice    Int
  qty          Int
  hppSnapshot  Int
  lineTotal    Int
  order        Order   @relation(fields: [orderId], references: [id], onDelete: Cascade)
  variant      Variant @relation(fields: [variantId], references: [id])
  review       Review?
}

model Payment {
  id                String        @id @default(cuid())
  orderId           String
  provider          String
  providerOrderId   String        @unique
  transactionId     String?       @unique
  method            String?
  snapToken         String?
  status            PaymentStatus @default(PENDING)
  grossAmount       Int
  expiredAt         DateTime?
  rawNotification   Json?
  createdAt         DateTime      @default(now())
  order             Order         @relation(fields: [orderId], references: [id], onDelete: Cascade)
}

model WebhookEvent {
  id          String   @id @default(cuid())
  provider    String
  eventKey    String   @unique
  signatureOk Boolean
  processed   Boolean  @default(false)
  receivedAt  DateTime @default(now())
}

model Shipment {
  id              String   @id @default(cuid())
  orderId         String   @unique
  courier         String
  service         String
  resi            String?
  trackingStatus  String?
  lastTracking    Json?
  updatedAt       DateTime @updatedAt
  order           Order    @relation(fields: [orderId], references: [id], onDelete: Cascade)
}

model ReturnRequest {
  id           String       @id @default(cuid())
  orderId      String
  userId       String
  reason       String       @db.Text
  photos       Json
  status       ReturnStatus @default(DIAJUKAN)
  adminNote    String?
  refundAmount Int?
  createdAt    DateTime     @default(now())
  updatedAt    DateTime     @updatedAt
  order        Order        @relation(fields: [orderId], references: [id], onDelete: Cascade)
}

model Refund {
  id               String   @id @default(cuid())
  orderId          String
  amount           Int
  providerRefundId String?  @unique
  status           String
  createdAt        DateTime @default(now())
  order            Order    @relation(fields: [orderId], references: [id], onDelete: Cascade)
}

model Review {
  id          String    @id @default(cuid())
  userId      String
  productId   String
  orderItemId String    @unique
  rating      Int
  body        String    @db.Text
  photos      Json?
  isApproved  Boolean   @default(false)
  createdAt   DateTime  @default(now())
  user        User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  product     Product   @relation(fields: [productId], references: [id], onDelete: Cascade)
  orderItem   OrderItem @relation(fields: [orderItemId], references: [id], onDelete: Cascade)
}

model Voucher {
  id          String        @id @default(cuid())
  code        String        @unique
  type        VoucherType
  value       Int
  minSpend    Int           @default(0)
  quota       Int?
  usedCount   Int           @default(0)
  scope       VoucherScope  @default(PUBLIK)
  startAt     DateTime
  endAt       DateTime
  isActive    Boolean       @default(true)
  assignments VoucherAssignment[]
}

model VoucherAssignment {
  id        String  @id @default(cuid())
  voucherId String
  userId    String
  usedAt    DateTime?
  voucher   Voucher @relation(fields: [voucherId], references: [id], onDelete: Cascade)
  user      User    @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([voucherId, userId])
}

model StockMovement {
  id        String        @id @default(cuid())
  variantId String
  type      StockMoveType
  qty       Int
  refType   String
  refId     String
  note      String?
  createdAt DateTime      @default(now())
  variant   Variant       @relation(fields: [variantId], references: [id], onDelete: Cascade)

  @@unique([type, refType, refId, variantId])
}

model Supplier {
  id           String           @id @default(cuid())
  name         String
  contact      String
  phone        String
  email        String?
  price        Int
  moq          Int
  leadTimeDays Int
  qualityScore Int              @default(3)
  batches      ProductionBatch[]
}

model ProductionBatch {
  id              String      @id @default(cuid())
  code            String      @unique
  productId       String
  supplierId      String?
  qtyOrdered      Int
  qtyReceived     Int         @default(0)
  qtyPassedQc     Int         @default(0)
  qcStatus        QcStatus    @default(MENUNGGU)
  status          BatchStatus @default(PROTOTYPE)
  costMaterial    Int         @default(0)
  costLabel       Int         @default(0)
  costHangtag     Int         @default(0)
  costPackaging   Int         @default(0)
  costOther       Int         @default(0)
  createdAt       DateTime    @default(now())
  supplier        Supplier?   @relation(fields: [supplierId], references: [id])
  hpp             HppSnapshot[]
}

model HppSnapshot {
  id        String          @id @default(cuid())
  variantId String
  batchId   String?
  hppUnit   Int
  recordedAt DateTime       @default(now())
  variant   Variant         @relation(fields: [variantId], references: [id], onDelete: Cascade)
  batch     ProductionBatch? @relation(fields: [batchId], references: [id])
}

model Expense {
  id        String   @id @default(cuid())
  date      DateTime
  category  String
  amount    Int
  note      String?
  batchId   String?  @unique
  createdAt DateTime @default(now())
}

model Capital {
  id     String   @id @default(cuid())
  date   DateTime
  amount Int
  note   String?
}

model ProfitAllocation {
  id           String   @id @default(cuid())
  periodMonth  String   @unique
  totalProfit  Int
  reinvestasi  Int
  founder      Int
  cadangan     Int
  marketingRd  Int
  createdAt    DateTime @default(now())
}

model Campaign {
  id          String   @id @default(cuid())
  name        String
  type        String
  description String?  @db.Text
  startAt     DateTime
  endAt       DateTime
  isActive    Boolean  @default(true)
}

model WaitlistEntry {
  id         String    @id @default(cuid())
  email      String
  variantId  String
  notifiedAt DateTime?
  createdAt  DateTime  @default(now())
  variant    Variant   @relation(fields: [variantId], references: [id], onDelete: Cascade)

  @@unique([email, variantId])
}

model HeroSlide {
  id          String    @id @default(cuid())
  imageUrl    String
  headline    String
  ctaLabel    String
  ctaUrl      String
  durationSec Int       @default(5)
  sortOrder   Int       @default(0)
  status      String    @default("DRAFT")
  publishAt   DateTime?
}

model ContentBlock {
  id        String    @id @default(cuid())
  key       String    @unique
  title     String
  body      String    @db.Text
  status    String    @default("DRAFT")
  publishAt DateTime?
  updatedAt DateTime  @updatedAt
}

model SiteSetting {
  key   String @id
  value Json
}

model Notification {
  id        String    @id @default(cuid())
  userId    String
  type      String
  title     String
  body      String
  readAt    DateTime?
  createdAt DateTime  @default(now())
}

model AuditLog {
  id        String   @id @default(cuid())
  actorId   String
  action    String
  entity    String
  entityId  String
  before    Json?
  after     Json?
  createdAt DateTime @default(now())
}
```

### Variabel Lingkungan (`.env.example`)
```env
# Database Neon
DATABASE_URL=
DIRECT_URL=

# Auth.js dan Google OAuth
AUTH_SECRET=
AUTH_URL=
AUTH_GOOGLE_ID=
AUTH_GOOGLE_SECRET=

# Admin awal
ADMIN_EMAIL=

# Midtrans
MIDTRANS_SERVER_KEY=
MIDTRANS_CLIENT_KEY=
MIDTRANS_IS_PRODUCTION=false

# Ongkir dan pelacakan resi (RajaOngkir)
RAJAONGKIR_API_KEY=

# Email (Resend)
RESEND_API_KEY=
EMAIL_FROM=

# Penyimpanan objek (Vercel Blob)
BLOB_READ_WRITE_TOKEN=

# Cron cadangan harian
CRON_SECRET=

# Umum
NEXT_PUBLIC_APP_URL=
NEXT_PUBLIC_WHATSAPP=
NEXT_PUBLIC_INSTAGRAM=https://instagram.com/dindelionhijab
NEXT_PUBLIC_TIKTOK=https://tiktok.com/@dindelionhijab

# Aplikasi HP (Expo)
EXPO_PUBLIC_API_URL=
```

### Panduan README
- Isi README: satu kalimat tentang Dindelion Hijab, screenshot asli dari website dan aplikasi, daftar fitur utama (sama dengan Bab 2), cara menjalankan lokal dalam 5 langkah (instal, salin .env.example, migrasi Prisma, jalankan seed admin, jalankan server), daftar variabel lingkungan, dan cara deploy ke Vercel serta rilis aplikasi HP.
- Larangan README: jangan memakai emoji di judul atau daftar, deretan badge, kalimat "Built with love", atau klaim "production-ready", "enterprise-grade", atau "blazing fast".
- Jangan mencantumkan fitur, perintah, atau screenshot yang tidak ada di proyek.
- Jangan menulis kunci rahasia atau nilai variabel asli di README. Cukup nama variabel dan fungsinya.

---

## 11. Tahapan Pengerjaan & Daftar Tugas

### Tahap 1: Fondasi Proyek dan Seluruh UI Website
*Tujuan: Membangun seluruh antarmuka website yang responsif (mobile-first) dengan struktur data sesuai skema. Data tampilan memakai tipe data yang sama dengan API, sehingga nanti tinggal disambungkan ke database.*
- [ ] **Task 1.1 (Foundations & Design System)**: Setup Next.js App Router dengan TypeScript dan Tailwind CSS. Buat token warna (Plum, Rose Blush, Cream, Mauve, Cocoa beserta skala di Bab 4), font Cormorant Garamond dan DM Sans, serta komponen dasar: tombol, input, kartu produk, drawer, dropdown, dialog konfirmasi, toast, loading, empty state, dan error state.
- [ ] **Task 1.2 (Layout & Navigasi Website)**: Buat Layout Publik dan Layout Pelanggan di `app/(public)/layout.tsx` dan `app/(customer)/layout.tsx`. Navbar dengan logo, announcement bar dari CMS, dan drawer di layar kecil. Buat Layout Explore dengan sidebar Product Details, Style Guide, dan Collections beserta animasi halus. Buat Layout Admin dengan collapsible sidebar 11 menu, topbar berisi notifikasi, profil, dan logout.
- [ ] **Task 1.3 (Home `/`)**: Buat carousel campaign dengan transisi fade, navigasi panah, pagination, dan swipe. Buat blok featured products, collections, pilihan warna, keunggulan brand, detail material, style inspiration, review, brand story, media sosial Instagram dan TikTok @dindelionhijab, serta footer.
- [ ] **Task 1.4 (Tentang Kami `/tentang-kami`)**: Buat brand story, visi, misi, values, perjalanan brand, dan komitmen kualitas dari data konten.
- [ ] **Task 1.5 (Explore `/explore`)**: Buat katalog dengan kolom pencarian, filter kategori, warna, koleksi, rentang harga, stok, dan pengurutan. Tampilkan label Habis dan Coming Soon.
- [ ] **Task 1.6 (Detail Produk `/explore/produk/[slug]`)**: Buat galeri foto dan video, informasi nama, harga, promo, warna, SKU, stok, jumlah, material, ukuran, tekstur, draping, finishing, care instructions, packaging, review, related products, tombol Tambah ke Tas dan Beli Sekarang. Pemilihan warna memperbarui foto, SKU, harga, dan stok.
- [ ] **Task 1.7 (Collections `/explore/collections` dan `/explore/collections/[slug]`)**: Buat daftar koleksi dan detail koleksi dengan foto campaign, nama, deskripsi, tanggal launching, dan produk terkait. Termasuk koleksi The Romantic Edit.
- [ ] **Task 1.8 (Style Guide `/explore/style-guide`)**: Buat inspirasi OOTD, tutorial hijab, rekomendasi warna dan outfit, serta Shop the Look yang menautkan produk.
- [ ] **Task 1.9 (Customer Care `/customer-care`)**: Buat tombol WhatsApp, tombol email, FAQ, panduan pembelian, pembayaran, pengiriman, retur, privasi, dan terms.
- [ ] **Task 1.10 (Daftar, Login, dan Halaman Akun Publik)**: Buat halaman `/daftar`, `/login`, `/verifikasi-email`, `/lupa-password`, `/reset-password`, dan `/lengkapi-username` dengan validasi form dan semua state (loading, error, dan sukses).
- [ ] **Task 1.11 (Shopping Bag, Checkout, dan Payment Tampilan)**: Buat `/bag` dengan checkbox, hapus, jumlah, dan voucher. Buat `/checkout` dengan form identitas, alamat, ekspedisi, ongkir, voucher, catatan, dan ringkasan total. Buat `/payment/[nomorPesanan]` sebagai tampilan status pembayaran.
- [ ] **Task 1.12 (Track Order dan Account Menu)**: Buat `/track-order`, `/track-order/[nomorPesanan]`, `/akun`, `/akun/profil`, `/akun/pesanan`, `/akun/wishlist`, `/akun/alamat`, `/akun/ulasan`, `/akun/voucher`, dan `/akun/return-refund` dengan timeline status Pending Payment sampai Refunded.
- [ ] **Task 1.13 (Dashboard dan Menu Admin)**: Buat `/admin`, `/admin/orders`, `/admin/products`, `/admin/inventory`, `/admin/production`, `/admin/customers`, `/admin/finance`, `/admin/marketing`, `/admin/content`, `/admin/reports`, dan `/admin/settings` dengan grafik, tabel rapi, filter periode, dan semua state.

### Tahap 2: Database, Autentikasi, dan Logika Bisnis
*Tujuan: Menghubungkan seluruh halaman ke Neon DB dengan Prisma, menerapkan autentikasi, dan menjalankan aturan stok, pesanan, serta keuangan di server.*
- [ ] **Task 2.1 (Skema Prisma & Neon)**: Tulis `prisma/schema.prisma` sesuai Bab 10, jalankan migrasi pertama ke Neon, dan buat seed admin dari `ADMIN_EMAIL`. Pastikan tidak ada data uji di seed produksi.
- [ ] **Task 2.2 (Autentikasi Credentials & Google)**: Konfigurasi Auth.js di `app/api/auth/[...nextauth]` dengan Credentials dan Google OAuth. Implementasikan hashing bcrypt, kunci akun 15 menit setelah 5 kali salah password, verifikasi email, dan reset password dengan token 60 menit sekali pakai.
- [ ] **Task 2.3 (Lengkapi Username Google)**: Terapkan aturan pengguna Google baru wajib mengisi username unik sebelum akses ke Shopping Bag dan Checkout. Tampilkan sapaan "Hi, [username]!" dari kolom username.
- [ ] **Task 2.4 (Katalog dan Detail Produk dari Database)**: Ganti data tampilan dengan query Prisma untuk katalog, filter, pengurutan, detail produk, dan pemilihan warna. Hanya status Published yang ditampilkan.
- [ ] **Task 2.5 (Shopping Bag dan Wishlist)**: Simpan BagItem dan WishlistItem di database dengan validasi stok di server. Subtotal dihitung di server.
- [ ] **Task 2.6 (Checkout, Reservasi Stok, dan Nomor Pesanan)**: Buat transaksi database untuk validasi stok dan harga, reservasi stok di StockMovement dan Variant.reserved, validasi voucher, pembuatan nomor `DH-YYYYMMDD-XXXXX`, dan pembuatan Order serta OrderItem dengan HPP snapshot.
- [ ] **Task 2.7 (Ongkir Integrasi RajaOngkir)**: Buat endpoint server untuk daftar ekspedisi dan ongkir berdasarkan kota dan berat. Kunci API hanya di server.
- [ ] **Task 2.8 (Status Pesanan & Alokasi Stok)**: Terapkan urutan status Bab 6 bagian Q di satu fungsi transisi status. Alokasi stok dari reserved ke terjual saat Paid. Pelepasan reserved saat Cancelled atau kedaluwarsa, dengan pengecekan kedaluwarsa saat halaman dimuat.
- [ ] **Task 2.9 (Review Verified Purchase)**: Buat ulasan hanya untuk OrderItem milik pelanggan dengan status Completed. Satu ulasan per OrderItem. Persetujuan admin sebelum tampil.
- [ ] **Task 2.10 (Account Menu dan Pengajuan Retur)**: Simpan profil, alamat utama, dan wishlist. Buat pengajuan retur di ReturnRequest dalam 7 hari setelah Delivered, dengan unggahan foto ke Vercel Blob privat.
- [ ] **Task 2.11 (Admin Orders)**: Buat daftar, detail, pencarian, filter, ekspor Excel, perpindahan status berurutan, input pesanan manual dari kanal Shopee, WhatsApp, Instagram, dan Offline, invoice, packing list, dan label pengiriman.
- [ ] **Task 2.12 (Admin Products dan Website Content)**: Buat CRUD produk, kategori, koleksi, warna, SKU unik, foto dan video ke Vercel Blob, SEO, dan status Draft, Published, Coming Soon, Archived. Buat CMS dengan pratinjau, publish, dan jadwal publikasi.
- [ ] **Task 2.13 (Admin Inventory)**: Buat stok masuk, keluar, cacat, retur, stok minimum, nilai persediaan, dan riwayat StockMovement dengan pencegahan pencatatan ganda.
- [ ] **Task 2.14 (Admin Production dan Suppliers)**: Buat database supplier, skor berbobot, prototype, batch produksi, biaya, QC, dan aturan hanya produk lolos QC yang masuk stok jual.
- [ ] **Task 2.15 (Admin Customers)**: Buat database pelanggan, riwayat pembelian, total transaksi, produk favorit, ulasan, feedback, komplain, retur, dan segmen VIP, Repeat, dan Baru.
- [ ] **Task 2.16 (Admin Finance)**: Buat modal, pemasukan otomatis dari pesanan Paid, pengeluaran, HPP Calculator, Pricing Calculator, BEP, laba rugi, cash flow, dan ProfitAllocation 60/20/10/10 dengan pencegahan duplikasi.
- [ ] **Task 2.17 (Admin Marketing)**: Buat campaign, voucher dengan kuota, diskon, bundling, waitlist, restock email, content calendar, lookbook, dan analytics dari data pesanan.
- [ ] **Task 2.18 (Admin Dashboard dan Reports)**: Hitung KPI (omzet, laba, pesanan, pelanggan, produk terjual, stok, saldo kas, margin, conversion, repeat purchase, sell-through) dari query server. Buat grafik dan filter periode. Buat laporan PDF dan Excel untuk seluruh jenis laporan.
- [ ] **Task 2.19 (Admin Settings, Notifikasi, dan Audit Log)**: Buat pengaturan toko, payment, shipping, akun, keamanan, notifikasi, media sosial. Tulis audit log untuk perubahan harga, stok, status, refund, peran, dan konfigurasi.

### Tahap 3: Integrasi Pembayaran, Pengiriman, Email, dan Keamanan
*Tujuan: Menyambungkan layanan pihak ketiga yang diminta user dan memastikan keamanan serta idempotensi.*
- [ ] **Task 3.1 (Midtrans Snap & Webhook)**: Buat pembuatan transaksi Snap dengan order_id sama dengan nomor pesanan, metode QRIS, virtual account, transfer, dan e-wallet sesuai kanal aktif. Buat endpoint `/api/webhooks/midtrans` dengan verifikasi SHA512 signature, pencocokan gross_amount, penyimpanan WebhookEvent untuk idempotensi, dan transisi status Paid.
- [ ] **Task 3.2 (Batas Pembayaran & Refund)**: Terapkan batas 24 jam, status Cancelled dan pelepasan stok saat kedaluwarsa, serta refund penuh lewat API refund Midtrans dari Admin Orders dengan status Refunded.
- [ ] **Task 3.3 (Tracking Ekspedisi & Resi)**: Ambil status pengiriman dari RajaOngkir untuk Track Order. Jika tidak tersedia, admin mengisi resi secara manual di Admin Orders.
- [ ] **Task 3.4 (Email Transaksional)**: Kirim email verifikasi, reset password, konfirmasi pesanan, dan notifikasi waitlist restock lewat Resend. Tautan dan token tidak dicatat di log.
- [ ] **Task 3.5 (Notifikasi In-App Admin)**: Buat notifikasi topbar untuk pesanan baru, webhook gagal, stok minimum, dan komplain dari tabel Notification.
- [ ] **Task 3.6 (Keamanan & Rate Limit)**: Pasang rate limit di tabel RateLimit untuk login, daftar, ulasan, feedback, dan waitlist. Pastikan endpoint admin memeriksa peran di server. Pastikan tidak ada kunci rahasia di kode.
- [ ] **Task 3.7 (Cadangan Harian)**: Buat cron harian di `vercel.json` yang memanggil endpoint cadangan dengan CRON_SECRET, dan mengekspor data penting ke Vercel Blob privat.

### Tahap 4: Aplikasi HP Android dan iPhone (Expo)
*Tujuan: Membangun aplikasi HP dengan data dan API yang sama dengan website, mencakup seluruh layar pelanggan di Bab 3.*
- [ ] **Task 4.1 (Setup Expo & Design System Aplikasi)**: Buat proyek Expo dengan TypeScript dan Expo Router. Terapkan palet, font Cormorant Garamond dan DM Sans, serta komponen dasar yang sama dengan website.
- [ ] **Task 4.2 (Navigasi Tab & Drawer Explore)**: Buat tab bawah (Home, Explore, Shopping Bag, Track Order, Akun) dan drawer Explore berisi Product Details, Style Guide, dan Collections.
- [ ] **Task 4.3 (Layar Home dan Katalog)**: Buat layar Home (carousel, featured products, collections, pilihan warna, keunggulan brand, detail material, style inspiration, review, brand story, media sosial, dan footer) serta layar Explore dengan pencarian, filter, dan pengurutan dari endpoint yang sama dengan website.
- [ ] **Task 4.4 (Detail Produk, Collections, dan Style Guide)**: Buat layar detail produk dengan pemilihan warna, Tambah ke Tas, Beli Sekarang, dan review. Buat layar Collections, Detail Collection, dan Style Guide dengan Shop the Look.
- [ ] **Task 4.5 (Tentang Kami dan Customer Care)**: Buat layar Tentang Kami dan Customer Care dengan tombol WhatsApp dan email, FAQ, panduan, pembayaran, pengiriman, retur, privasi, dan terms.
- [ ] **Task 4.6 (Login, Daftar, dan Akun di Aplikasi)**: Buat layar Login (username atau email dan Google melalui browser), Daftar, Verifikasi Email, Lupa Password, Reset Password, dan Lengkapi Username. Token disimpan di SecureStore lewat `/api/mobile/login`.
- [ ] **Task 4.7 (Shopping Bag, Checkout, dan Payment)**: Buat layar Shopping Bag, Checkout dengan ongkir dan voucher, dan layar Payment yang membuka halaman Midtrans Snap di dalam aplikasi dan menampilkan status.
- [ ] **Task 4.8 (Track Order dan Account Menu)**: Buat layar Track Order, Account Menu, My Profile, My Orders, Wishlist, My Addresses, My Reviews, My Vouchers, Return & Refund, dan Logout. Buat Form Ulasan dengan foto.
- [ ] **Task 4.9 (Build APK, AAB, dan IPA)**: Konfigurasi EAS Build untuk Android (APK untuk uji dan AAB untuk Google Play) dan iOS (IPA untuk TestFlight dan App Store). Atur ikon, splash, nama, bundle identifier, dan package name sesuai brand.

### Tahap 5: Uji, Build, Deploy Vercel, dan Rilis Aplikasi
*Tujuan: Menguji seluruh fitur sebelum rilis dan mempublikasikan website serta aplikasi.*
- [ ] **Task 5.1 (Uji Website)**: Uji setiap fitur di Bab 2 "Yang Dikerjakan" satu per satu. Termasuk pengujian stok dengan dua checkout bersamaan, webhook dengan signature salah, webhook ganda, pembayaran kedaluwarsa, dan refund.
- [ ] **Task 5.2 (Uji Aplikasi HP)**: Uji alur belanja, login, Google OAuth, pembayaran di Midtrans Snap, dan Track Order di perangkat Android dan iPhone nyata.
- [ ] **Task 5.3 (Uji Aksesibilitas, SEO, dan Performa)**: Uji kontras, navigasi keyboard, alt text, title dan meta per halaman, sitemap, robots, dan Lighthouse untuk halaman publik.
- [ ] **Task 5.4 (Bersih-bersih Kode)**: Hapus TODO, kode mati, console.log debug, dan data uji di jalur produksi. Pastikan tidak ada kunci rahasia di kode. Jalankan lint dan typecheck.
- [ ] **Task 5.5 (Deploy Website ke Vercel)**: Set variabel lingkungan di Vercel, jalankan migrasi produksi ke Neon, deploy website, lalu daftarkan URL webhook Midtrans dan callback Google OAuth.
- [ ] **Task 5.6 (Rilis Google Play dan App Store/TestFlight)**: Unggah AAB ke Google Play Console dengan kebijakan privasi dan Data safety. Unggah IPA ke App Store Connect dan TestFlight, lalu kirim ke review Apple.
- [ ] **Task 5.7 (README)**: Tulis README.md sesuai Panduan README di Bab 10.

---

## 12. Master Starter Prompt (Siap Coding untuk AI Agent)
*Salin prompt di bawah ini ke Claude Code atau Cursor untuk memulai pengerjaan:*
```markdown
Halo! Kamu berperan sebagai Senior Fullstack Architect dan Lead Developer.
Saya ingin membangun aplikasi Dindelion Hijab (website Next.js dan aplikasi HP Expo) berdasarkan dokumen PRD ini.

Silakan baca file @PRD.md

ATURAN EKSEKUSI (WAJIB DIPATUHI):
1. Eksekusi per FASE (Milestone), bukan per task kecil. Kerjakan seluruh task di dalam satu fase sampai tuntas dalam satu putaran kerja, lalu berhenti.
2. Mulai dari Tahap 1 (Fondasi dan Seluruh UI Website). Selesaikan seluruh Task 1.1 sampai 1.13 secara lengkap dengan semua state (loading, empty, error, disabled) sebelum melapor. Jangan membuat halaman placeholder atau tulisan "sedang dalam pengembangan".
3. Setelah satu fase selesai, laporkan ringkas apa yang dibuat, daftar rute atau layar yang sudah jadi, daftar hasil uji, dan hal yang masih terbuka. Lalu TUNGGU instruksi konfirmasi saya sebelum memulai fase berikutnya.
4. Jangan menambah fitur di luar PRD. Jangan membuat tombol tanpa fungsi. Jangan membuat pembayaran palsu.
5. Selalu patuhi Tech Stack (Next.js App Router, TypeScript, Neon DB PostgreSQL, Prisma, Tailwind CSS, Auth.js, Google OAuth, Expo untuk aplikasi HP), skema database Bab 10, Design System Bab 4 (palet #EBCBD7, #FAF5EC, #813A50, #B78D9F, #594039; font Cormorant Garamond dan DM Sans), Keamanan Bab 8, Copywriting Bab 9, serta Larangan Kode dan Panduan README di Bab 10.
6. Setiap aturan bisnis (urutan status, batas pembayaran 24 jam, reservasi stok, alokasi laba 60/20/10/10, verifikasi webhook) mengikuti Bab 6 secara persis.

Jika kamu sudah membaca dan memahami PRD, berikan ringkasan singkat pemahamanmu, daftar fase, dan tanyakan kesiapan saya untuk mulai dari Fase 1 (Tahap 1).
```
