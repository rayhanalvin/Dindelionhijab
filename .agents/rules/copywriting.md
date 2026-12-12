---
trigger: always_on
description: "Gaya bahasa, larangan copywriting, dan aturan data dummy Dindelion Hijab (Bab 9)."
---

# Copywriting & Data Dummy (Bab 9)

## Gaya Bahasa
Hangat, elegan, dan membumi. Kata "Kamu" untuk pelanggan, "Kami" untuk brand. Kalimat pendek, bersih, tidak berlebihan.

## Larangan Copywriting
- Jangan memakai kata pengisi: "Revolusioner", "Seamless", "Unlock", "Elevate", "Tingkatkan", "Kelas dunia", "Canggih".
- Jangan memakai tanda hubung panjang (em-dash atau en-dash) di teks UI.
- Jangan memakai angka palsu yang terlihat presisi seperti "99,9%" atau "10.000+ pelanggan". Angka di halaman publik hanya dari data asli.
- Jangan membuat testimoni karangan, logo "Dipercaya oleh" tanpa kerja sama nyata, atau statistik pelanggan fiktif.
- Jangan memakai judul clickbait seperti "Wajib Coba!" atau "Diskon Gila-gilaan" yang tidak sesuai promo nyata.

## Contoh Teks Kunci
- Headline Home: "Style Your Every Day". Subjudul: "Pashmina Viscose Modal untuk harimu. Koleksi The Romantic Edit sudah tersedia."
- Tombol utama Home: "Lihat Koleksi".
- Add to Shopping Bag: "Tambah ke Tas". Buy Now: "Beli Sekarang".
- Pesan stok habis: "Stok warna ini habis. Pilih warna lain atau masuk waitlist."
- Pesan wajib login: "Masuk dulu untuk menambahkan produk ke tas belanja."
- Pesan kosong Shopping Bag: "Tas belanjamu masih kosong. Yuk, jelajahi koleksi di Explore."
- Pesan sukses checkout: "Pesanan {nomor} sudah dibuat. Selesaikan pembayaran sebelum 24 jam."
- Pesan error webhook (ke admin): "Notifikasi pembayaran {nomor} ditolak karena tanda tangan tidak cocok."
- Pesan verifikasi: "Kami sudah mengirim tautan verifikasi ke {email}. Tautan berlaku 24 jam."

## Data Dummy
- Dilarang memakai Lorem Ipsum.
- Halaman produksi memakai data asli yang diisi admin.
- Untuk uji sebelum rilis: gunakan data uji yang jelas palsu dan hapus sebelum deploy.
- Contoh data uji: produk "Pashmina Viscose Modal (uji)", kode PVM, harga Rp 129.000; warna "Dusty Rose" (DRS, `#EBCBD7`), "Mocha Latte" (MCL, `#594039`); WhatsApp uji 0800XXXXXXXX; email uji uji@contoh.test; nama penerima uji "Rania Putri (uji)"; kota uji Bandung, kode pos 40111.
- Jangan meninggalkan data uji di jalur produksi.
