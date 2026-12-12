---
trigger: always_on
description: "Larangan kode Dindelion Hijab (Bab 10). Berlaku untuk website dan aplikasi HP."
---

# Larangan Kode (Bab 10)

- Jangan membuat abstraksi atau file pembantu untuk satu pemakaian. Kode ditulis langsung di tempat dipakai.
- Jangan menambah library bila fitur bisa dibuat dengan bawaan stack. Library hanya untuk kebutuhan nyata (grafik, PDF, Excel, email, dan ikon).
- Jangan meninggalkan TODO, kode mati, data mock di jalur produksi, `console.log` debug, atau fungsi palsu yang selalu berhasil.
- Jangan menelan error (try/catch kosong). Error ditampilkan jelas ke pengguna dan dicatat di log server.
- Jangan memakai tipe longgar (`any`) atau mematikan aturan lint dan typecheck.
- Jangan menulis komentar yang hanya mengulang isi kode. Komentar hanya untuk alasan bisnis.
- Jangan menyalin blok logika yang sama di banyak tempat. Logika bersama dibuat satu fungsi (misal: hitung total, validasi stok, dan transisi status).
- Jangan membuat tombol tanpa fungsi.
- Jangan membuat halaman placeholder atau teks "sedang dalam pengembangan".
- Jangan menambah fitur di luar PRD.
- Jangan membuat pembayaran palsu atau simulasi webhook yang menandai pesanan lunas.
- Jalankan lint dan typecheck sebelum menyatakan pekerjaan selesai.
