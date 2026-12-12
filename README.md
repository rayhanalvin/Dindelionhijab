Dindelion Hijab

Toko online resmi Dindelion Hijab (Pashmina Viscose Modal) beserta sistem manajemen bisnis terpadu (pesanan, stok, produksi, keuangan, konten) dalam satu data. Satu backend melayani website Next.js dan aplikasi HP Android dan iPhone (Expo).

Status saat ini: Tahap 1 (UI website), Tahap 2 (database, autentikasi, logika bisnis inti), dan Tahap 3 (integrasi pembayaran, pengiriman, email, keamanan) selesai. Website terhubung ke Neon DB PostgreSQL melalui Prisma dan Auth.js. Integrasi Midtrans, RajaOngkir, dan Resend sudah terpasang dan aktif otomatis begitu kunci rahasia diisi. Aplikasi HP (Expo) dikerjakan pada Tahap 4.

Akun admin awal

- Username: dindelion
- Password: dinda10

Ubah password ini setelah login pertama sebelum dipakai di produksi.

Screenshot

Belum ada. Screenshot asli website akan ditambahkan setelah visual final.

Fitur Utama

- Home: announcement bar, navbar, carousel campaign otomatis, featured products, collections, pilihan warna, keunggulan brand, detail material, style inspiration, review, brand story, media sosial, dan footer.
- Explore: katalog dengan pencarian, filter kategori, warna, koleksi, rentang harga, ketersediaan stok, dan pengurutan.
- Detail produk: galeri foto dan video, pemilihan warna yang memperbarui SKU, harga, dan stok, tombol Tambah ke Tas dan Beli Sekarang, review, dan produk terkait.
- Collections dan detail collection dengan foto campaign, deskripsi, tanggal launching, dan produk terkait.
- Style Guide dengan inspirasi OOTD, tutorial hijab, dan Shop the Look.
- Tentang Kami: brand story, visi, misi, values, perjalanan, dan komitmen kualitas.
- Customer Care: WhatsApp, email, FAQ, panduan pembelian, pembayaran, pengiriman, retur, privasi, dan terms.
- Daftar, Login, Verifikasi Email, Lupa Password, Reset Password, dan Lengkapi Username.
- Shopping Bag, Checkout, dan Payment (tampilan).
- Track Order dan Account Menu (My Profile, My Orders, Wishlist, My Addresses, My Reviews, My Vouchers, Return & Refund, Logout).
- Dashboard admin dan 11 menu admin: Orders, Products, Inventory, Production & Suppliers, Customers, Finance, Marketing, Website Content, Reports, dan Settings.

Cara Menjalankan Lokal

1. Instal dependency: `npm install`
2. Salin `.env.example` menjadi `.env` dan isi nilainya.
3. Siapkan database Neon dan jalankan migrasi Prisma (Tahap 2): `npx prisma migrate dev`
4. Jalankan seed admin dari `ADMIN_EMAIL` (Tahap 2): `npx prisma db seed`
5. Jalankan server pengembangan: `npm run dev`

Perintah lain: `npm run build` untuk build produksi, `npm start` untuk menjalankan hasil build, `npm run lint` untuk lint, dan `npm run typecheck` untuk pemeriksaan tipe.

Variabel Lingkungan

- DATABASE_URL, DIRECT_URL: koneksi Neon DB PostgreSQL (pooler dan langsung).
- AUTH_SECRET, AUTH_URL, AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET: Auth.js dan Google OAuth.
- ADMIN_EMAIL: alamat email admin pertama.
- MIDTRANS_SERVER_KEY, MIDTRANS_CLIENT_KEY, MIDTRANS_IS_PRODUCTION: pembayaran Midtrans.
- RAJAONGKIR_API_KEY: ongkir dan pelacakan resi.
- RESEND_API_KEY, EMAIL_FROM: email transaksional.
- BLOB_READ_WRITE_TOKEN: penyimpanan objek Vercel Blob.
- CRON_SECRET: otentikasi endpoint cadangan harian.
- NEXT_PUBLIC_APP_URL, NEXT_PUBLIC_WHATSAPP, NEXT_PUBLIC_INSTAGRAM, NEXT_PUBLIC_TIKTOK: nilai publik.
- EXPO_PUBLIC_API_URL: alamat API untuk aplikasi HP.

Deploy dan Rilis

- Website: deploy ke Vercel, set variabel lingkungan, jalankan migrasi produksi ke Neon, lalu daftarkan URL webhook Midtrans dan callback Google OAuth.
- Aplikasi HP: build dengan EAS Build untuk Android (APK dan AAB) dan iOS (IPA), lalu unggah ke Google Play Console dan App Store Connect.

Catatan

- Aplikasi HP belum dibuat. Tahap 4 mengerjakannya dengan Expo.
- Dashboard admin hanya ada di website. Admin tidak memakai aplikasi HP.
- Data pada halaman saat ini adalah data uji yang jelas palsu dan dihapus sebelum deploy.
