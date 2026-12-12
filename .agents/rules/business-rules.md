---
trigger: model_decision
description: "Aturan bisnis Bab 6 Dindelion Hijab: urutan status pesanan, reservasi stok, batas pembayaran, reservasi/alokasi/pelepasan stok, alokasi laba, dan verifikasi webhook. Baca saat membangun alur pesanan, stok, pembayaran, produksi, atau keuangan."
---

# Aturan Bisnis (Bab 6)

## Urutan Status Pesanan (tetap)
`PENDING_PAYMENT` -> `PAID` -> `PROCESSING` -> `PACKED` -> `SHIPPED` -> `DELIVERED` -> `COMPLETED`. Status akhir: `CANCELLED`, `REFUNDED`. `RETURN` dapat masuk setelah `DELIVERED`. Admin tidak dapat melompati status. Terapkan di satu fungsi transisi status, bukan diulang di banyak tempat.

## Stok (reservasi, alokasi, pelepasan)
- Stok tersedia = `stokSiap - reserved`.
- Reservasi dibuat saat pesanan dibuat (Checkout). Reservasi berubah menjadi terjual saat pembayaran `PAID`. Reservasi dilepas saat pesanan `CANCELLED` atau kedaluwarsa.
- Setiap pergerakan stok dicatat di StockMovement dengan referensi pesanan atau batch. Catatan yang sama tidak dapat masuk dua kali (unique constraint).
- Stok masuk hanya dari batch produksi yang lolos QC.
- Pencegahan overselling: dua checkout bersamaan untuk stok terakhir, hanya satu yang berhasil; yang lain menerima pesan stok habis. Validasi stok dilakukan di dalam satu transaksi database.

## Checkout & Nomor Pesanan
- Nomor pesanan berformat `DH-YYYYMMDD-XXXXX` (XXXXX = 5 karakter acak), wajib unik.
- Ongkir dihitung dari kota dan kode pos tujuan lewat API ongkir; berat total dari berat produk.
- Voucher harus aktif, belum kedaluwarsa, memenuhi minimal belanja, dan kuota belum habis; satu voucher satu kali per akun.
- Total = subtotal - diskon + ongkir. Total tidak boleh di bawah Rp 0.
- Seluruh pembuatan pesanan dan reservasi stok dilakukan dalam satu transaksi database.
- HPP snapshot disimpan di OrderItem saat pesanan dibuat. Perubahan HPP tidak mengubah HPP historis pesanan lama.

## Pembayaran (Midtrans)
- Metode mengikuti kanal yang diaktifkan di Settings.
- Setiap notifikasi webhook diverifikasi signature SHA512 (`order_id`, `status_code`, `gross_amount`, server key). Signature salah ditolak dan dicatat.
- Nominal notifikasi harus sama dengan total pesanan tersimpan. Bila tidak sama, status tidak berubah dan admin diberi notifikasi.
- Idempotensi: setiap event disimpan di WebhookEvent (`eventKey` unik); notifikasi ulang diabaikan.
- Batas pembayaran 24 jam. Setelah itu status `CANCELLED` dan reservasi stok dilepas.
- Refund lewat API refund Midtrans dari Admin Orders. Status menjadi `REFUNDED` setelah refund berhasil.

## Review
- Hanya untuk item pesanan `COMPLETED` milik pelanggan (verified purchase). Satu item satu ulasan.
- Rating 1 sampai 5. Foto maksimal 3, ukuran maksimal 5 MB per foto.
- Tampil di halaman produk setelah disetujui admin.

## Retur
- Maksimal 7 hari setelah `DELIVERED`. Refund dilakukan penuh per pesanan.
- Alur: DIAJUKAN -> DISETUJUI/DITOLAK -> SELESAI.

## Produksi & Supplier
- Skor supplier berbobot: harga 40%, lead time 20%, MOQ 15%, kualitas QC 25%. Skor 1 sampai 5.
- HPP per unit = total biaya batch / jumlah produksi. Biaya batch: material kain, label, hangtag, packaging, lain.
- Status batch: PROTOTYPE -> PRODUKSI -> QC -> SELESAI. Jumlah lolos QC tidak boleh lebih dari jumlah diterima.
- Hanya unit lolos QC masuk stok jual; sisanya masuk catatan cacat.

## Keuangan
- Pemasukan dari pesanan `PAID` dicatat otomatis. Admin tidak mengisi pemasukan ganda.
- HPP Calculator menghitung HPP per unit dari biaya batch. Pricing Calculator menghitung harga jual dari HPP dan target margin.
- BEP = biaya tetap / margin kontribusi per unit.
- Alokasi laba bersih per periode: 60% reinvestasi, 20% founder, 10% cadangan, 10% marketing/R&D. Disimpan sekali per bulan (ProfitAllocation, `periodMonth` unik), tidak dihitung dobel.

## Segmen Pelanggan
- VIP: total belanja minimal Rp 2.000.000. Repeat: 2 pesanan `COMPLETED` atau lebih. Baru: lainnya.

## Dashboard KPI
- Margin = laba / omzet. Conversion = pesanan `PAID` / checkout dimulai. Repeat purchase = pelanggan dengan 2 pesanan `COMPLETED` atau lebih / pelanggan yang pernah membeli. Sell-through = unit terjual / total unit batch yang masuk stok jual.
- Periode filter: hari ini, 7 hari, 30 hari, bulan ini, rentang kustom.

## Pergerakan Pesanan Manual
- Pesanan manual memilih kanal (Shopee, WhatsApp, Instagram, Offline), lalu item, jumlah, harga, dan status pembayaran diisi admin. Tidak ada gateway untuk jenis ini. Stok dikurangi saat disimpan sebagai `PAID`.

## Waitlist & Restock
- Waitlist diisi dari produk Coming Soon. Saat restock, email dikirim satu kali per email.
