import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

/**
 * Seed data produk, koleksi, konten, dan pengaturan.
 * Semua entri ditandai "(uji)" dan dihapus sebelum deploy (Bab 9).
 * Tidak ada data uji ini di jalur produksi setelah pembersihan Tahap 5.
 */
async function main() {
  const care =
    "Cuci tangan dengan air dingin. Jangan gunakan pemutih. Setrika suhu rendah. Jemur di tempat teduh.";

  const categoryPashmina = await prisma.category.upsert({
    where: { slug: "pashmina" },
    update: {},
    create: { name: "Pashmina", slug: "pashmina" },
  });
  const categoryInstan = await prisma.category.upsert({
    where: { slug: "hijab-instan" },
    update: {},
    create: { name: "Hijab Instan", slug: "hijab-instan" },
  });
  const categoryBergo = await prisma.category.upsert({
    where: { slug: "bergo" },
    update: {},
    create: { name: "Bergo", slug: "bergo" },
  });

  const romantic = await prisma.collection.upsert({
    where: { slug: "the-romantic-edit" },
    update: {},
    create: {
      name: "The Romantic Edit (uji)",
      slug: "the-romantic-edit",
      description:
        "Koleksi pashmina viscose modal dengan warna lembut untuk hari hari romantis. Data uji sebelum rilis.",
      heroImage: "",
      launchDate: new Date("2026-11-01T00:00:00.000Z"),
      status: "PUBLISHED",
    },
  });
  const everyday = await prisma.collection.upsert({
    where: { slug: "everyday-basic" },
    update: {},
    create: {
      name: "Everyday Basic (uji)",
      slug: "everyday-basic",
      description:
        "Warna netral yang mudah dipadukan untuk aktivitas harian. Data uji sebelum rilis.",
      heroImage: "",
      launchDate: new Date("2026-12-20T00:00:00.000Z"),
      status: "COMING_SOON",
    },
  });

  const product = await prisma.product.upsert({
    where: { slug: "pashmina-viscose-modal-dusty-rose-uji" },
    update: {},
    create: {
      code: "PVM",
      name: "Pashmina Viscose Modal (uji)",
      slug: "pashmina-viscose-modal-dusty-rose-uji",
      description:
        "Pashmina viscose modal dengan jatuh kain yang lembut dan mudah dibentuk. Data uji sebelum rilis.",
      material: "Viscose Modal 100%",
      size: "175 x 75 cm",
      texture: "Halus dengan sedikit kilau matte",
      draping: "Jatuh lembut dan mudah dibentuk",
      finishing: "Jahit tepi rapi dengan jahit tangan di ujung",
      careInstructions: care,
      packaging: "Box kraft dengan kartu perawatan",
      weightGram: 180,
      basePrice: 129000,
      promoPrice: 109000,
      isFeatured: true,
      status: "PUBLISHED",
      seoTitle: "Pashmina Viscose Modal Dusty Rose | Dindelion Hijab",
      seoDescription: "Pashmina viscose modal warna Dusty Rose, ukuran 175 x 75 cm.",
      categoryId: categoryPashmina.id,
      collectionId: romantic.id,
      variants: {
        create: [
          {
            colorName: "Dusty Rose",
            colorHex: "#EBCBD7",
            sku: "DH-PVM-DRS-STD",
            price: 129000,
            promoPrice: 109000,
            stokSiap: 24,
            minimum: 5,
          },
          {
            colorName: "Mocha Latte",
            colorHex: "#594039",
            sku: "DH-PVM-MCL-STD",
            price: 129000,
            stokSiap: 12,
            minimum: 5,
          },
          {
            colorName: "Plum",
            colorHex: "#813A50",
            sku: "DH-PVM-PLM-STD",
            price: 135000,
            promoPrice: 119000,
            stokSiap: 3,
            reserved: 3,
            minimum: 5,
          },
        ],
      },
    },
    include: { variants: true },
  });

  // Media placeholder (url kosong) per varian, ditandai label "Foto produk" di UI.
  for (const variant of product.variants) {
    const existing = await prisma.media.findFirst({ where: { variantId: variant.id } });
    if (!existing) {
      await prisma.media.create({
        data: {
          productId: product.id,
          variantId: variant.id,
          url: "",
          type: "image",
          altText: `Foto produk ${product.name} warna ${variant.colorName} (uji)`,
          sortOrder: 0,
        },
      });
    }
  }

  const product2 = await prisma.product.upsert({
    where: { slug: "pashmina-viscose-modal-mocha-latte-uji" },
    update: {},
    create: {
      code: "PVM2",
      name: "Pashmina Viscose Modal Mocha (uji)",
      slug: "pashmina-viscose-modal-mocha-latte-uji",
      description:
        "Pashmina viscose modal warna Mocha Latte yang hangat dan netral. Data uji sebelum rilis.",
      material: "Viscose Modal 100%",
      size: "175 x 75 cm",
      texture: "Halus dengan sedikit kilau matte",
      draping: "Jatuh lembut dan mudah dibentuk",
      finishing: "Jahit tepi rapi dengan jahit tangan di ujung",
      careInstructions: care,
      packaging: "Box kraft dengan kartu perawatan",
      weightGram: 180,
      basePrice: 139000,
      isFeatured: true,
      status: "PUBLISHED",
      seoTitle: "Pashmina Viscose Modal Mocha Latte | Dindelion Hijab",
      seoDescription: "Pashmina viscose modal warna Mocha Latte, ukuran 175 x 75 cm.",
      categoryId: categoryPashmina.id,
      collectionId: romantic.id,
      variants: {
        create: [
          {
            colorName: "Mocha Latte",
            colorHex: "#594039",
            sku: "DH-PVM-MCL-LNG",
            price: 139000,
            stokSiap: 18,
            minimum: 5,
          },
        ],
      },
    },
    include: { variants: true },
  });
  for (const variant of product2.variants) {
    await prisma.media.create({
      data: {
        productId: product2.id,
        variantId: variant.id,
        url: "",
        type: "image",
        altText: `Foto produk ${product2.name} warna ${variant.colorName} (uji)`,
        sortOrder: 0,
      },
    });
  }

  const product3 = await prisma.product.upsert({
    where: { slug: "hijab-instan-dusty-rose-uji" },
    update: {},
    create: {
      code: "HIN",
      name: "Hijab Instan Dusty Rose (uji)",
      slug: "hijab-instan-dusty-rose-uji",
      description: "Hijab instan praktis dengan warna Dusty Rose. Data uji sebelum rilis.",
      material: "Viscose Modal 100%",
      size: "All size",
      texture: "Halus dan adem",
      draping: "Rapi di wajah",
      finishing: "Jahit tepi rapi",
      careInstructions: care,
      packaging: "Plastik ziplock dengan kartu perawatan",
      weightGram: 150,
      basePrice: 99000,
      isFeatured: true,
      status: "PUBLISHED",
      seoTitle: "Hijab Instan Dusty Rose | Dindelion Hijab",
      seoDescription: "Hijab instan warna Dusty Rose, all size.",
      categoryId: categoryInstan.id,
      collectionId: romantic.id,
      variants: {
        create: [
          {
            colorName: "Dusty Rose",
            colorHex: "#EBCBD7",
            sku: "DH-HIN-DRS-ALL",
            price: 99000,
            promoPrice: 89000,
            stokSiap: 7,
            minimum: 5,
          },
          {
            colorName: "Plum",
            colorHex: "#813A50",
            sku: "DH-HIN-PLM-ALL",
            price: 99000,
            stokSiap: 0,
            minimum: 5,
          },
        ],
      },
    },
    include: { variants: true },
  });
  for (const variant of product3.variants) {
    await prisma.media.create({
      data: {
        productId: product3.id,
        variantId: variant.id,
        url: "",
        type: "image",
        altText: `Foto produk ${product3.name} warna ${variant.colorName} (uji)`,
        sortOrder: 0,
      },
    });
  }

  const product4 = await prisma.product.upsert({
    where: { slug: "bergo-mocha-latte-uji" },
    update: {},
    create: {
      code: "BRG",
      name: "Bergo Mocha Latte (uji)",
      slug: "bergo-mocha-latte-uji",
      description: "Bergo dengan warna Mocha Latte untuk aktivitas harian. Data uji sebelum rilis.",
      material: "Viscose Modal 100%",
      size: "All size",
      texture: "Halus dan adem",
      draping: "Rapi dan pas di kepala",
      finishing: "Jahit tepi rapi",
      careInstructions: care,
      packaging: "Plastik ziplock dengan kartu perawatan",
      weightGram: 160,
      basePrice: 115000,
      isFeatured: false,
      status: "COMING_SOON",
      seoTitle: "Bergo Mocha Latte | Dindelion Hijab",
      seoDescription: "Bergo warna Mocha Latte, all size.",
      categoryId: categoryBergo.id,
      collectionId: everyday.id,
      variants: {
        create: [
          {
            colorName: "Mocha Latte",
            colorHex: "#594039",
            sku: "DH-BRG-MCL-ALL",
            price: 115000,
            stokSiap: 0,
            minimum: 5,
          },
        ],
      },
    },
    include: { variants: true },
  });
  for (const variant of product4.variants) {
    await prisma.media.create({
      data: {
        productId: product4.id,
        variantId: variant.id,
        url: "",
        type: "image",
        altText: `Foto produk ${product4.name} warna ${variant.colorName} (uji)`,
        sortOrder: 0,
      },
    });
  }

  // Slide carousel home.
  const slideCount = await prisma.heroSlide.count();
  if (slideCount === 0) {
    await prisma.heroSlide.createMany({
      data: [
        {
          imageUrl: "",
          headline: "Style Your Every Day",
          subheadline:
            "Pashmina Viscose Modal untuk harimu. Koleksi The Romantic Edit sudah tersedia.",
          ctaLabel: "Lihat Koleksi",
          ctaUrl: "/explore/collections/the-romantic-edit",
          durationSec: 5,
          sortOrder: 0,
          status: "PUBLISHED",
        },
        {
          imageUrl: "",
          headline: "Lembut untuk Hari Panjangmu",
          subheadline: "Viscose modal yang jatuh lembut dan nyaman dipakai seharian.",
          ctaLabel: "Jelajahi Katalog",
          ctaUrl: "/explore",
          durationSec: 6,
          sortOrder: 1,
          status: "PUBLISHED",
        },
        {
          imageUrl: "",
          headline: "Warna Lembut, Gaya Hangat",
          subheadline: "Dusty Rose, Mocha Latte, dan Plum untuk gaya harianmu.",
          ctaLabel: "Lihat Warna",
          ctaUrl: "/explore",
          durationSec: 5,
          sortOrder: 2,
          status: "PUBLISHED",
        },
      ],
    });
  }

  // Konten CMS.
  const blocks: { key: string; title: string; body: string }[] = [
    {
      key: "announcement",
      title: "Announcement Bar",
      body: "Gratis konsultasi warna lewat WhatsApp. Koleksi The Romantic Edit sudah tersedia.",
    },
    {
      key: "brandStory",
      title: "Brand Story",
      body: "Dindelion Hijab lahir dari kecintaan pada pashmina viscose modal yang jatuh lembut dan nyaman dipakai seharian. Kami memilih kain berkualitas, menjaga kerapian jahitan, dan menyiapkan warna lembut yang mudah dipadukan. Setiap koleksi dirancang dengan nuansa Modern Romantic yang feminin, elegan, dan tetap terjangkau, agar kamu percaya diri di setiap momen.",
    },
    {
      key: "vision",
      title: "Visi",
      body: "Menjadi brand pashmina viscose modal pilihan utama di Indonesia yang dikenal karena kualitas konsisten, warna lembut yang khas, dan pengalaman belanja yang hangat.",
    },
    {
      key: "mission",
      title: "Misi",
      body: "Memilih kain viscose modal yang lembut, adem, dan jatuh indah di wajah.|Menjaga kerapian jahitan serta konsistensi warna di setiap batch produksi.|Menghadirkan warna dan desain bernuansa Modern Romantic yang mudah dipadukan.|Melayani pelanggan dengan ramah, jujur, dan jelas di setiap kanal.",
    },
    {
      key: "values",
      title: "Values",
      body: "Kualitas|Setiap unit melewati pemeriksaan sebelum masuk stok jual, sehingga yang sampai ke tanganmu selalu rapi.||Warna Konsisten|Palet Dusty Rose, Mocha Latte, dan Plum dijaga sama di setiap produksi.||Feminin & Elegan|Desain bernuansa Modern Romantic yang lembut, anggun, dan tetap stylish.||Ramah|Kami menjawab pertanyaanmu dengan jelas dan cepat lewat WhatsApp maupun email.",
    },
    {
      key: "journey",
      title: "Perjalanan Brand",
      body: "2024|Awal Produksi|Batch pertama pashmina viscose modal dibuat dengan standar jahitan yang ketat.||2025|Toko Offline|Melayani pelanggan langsung dan mendengar masukan mereka secara tatap muka.||2026|Website dan Aplikasi|Belanja, melacak pesanan, dan mengelola pembayaran dari satu tempat.",
    },
    {
      key: "quality",
      title: "Komitmen Kualitas",
      body: "Setiap unit diperiksa sebelum dikirim. Kami mencatat setiap catatan cacat dan menggantinya bila perlu, sehingga kamu menerima pashmina dalam kondisi terbaik. Kepuasanmu adalah prioritas kami.",
    },
    {
      key: "material",
      title: "Detail Material",
      body: "Viscose modal adalah serat yang lembut, adem, dan jatuh ringan di wajah. Cocok untuk hijab harian karena mudah dibentuk, tidak kaku, dan nyaman dipakai seharian. Ukuran 175 x 75 cm, tekstur halus dengan sedikit kilau matte, serta finishing jahit tepi yang rapi.",
    },
    {
      key: "styleInspiration",
      title: "Style Inspiration",
      body: "OOTD Netral untuk Kerja|Padukan pashmina warna Mocha Latte dengan kemeja putih dan celana netral untuk tampilan rapi dan profesional.||Tutorial Pashmina Simple|Lipat pashmina menjadi dua, kenakan dengan satu sisi lebih panjang, lalu semat agar rapi di wajah.||Warna Lembut untuk Hari Cerah|Dusty Rose dan Plum memberi kesan hangat dan anggun untuk aktivitas harian maupun acara spesial.||Gaya Elegan untuk Acara|Pilih warna Plum dengan detail lipatan asimetris untuk siluet yang anggun dan modern.",
    },
    {
      key: "faq",
      title: "FAQ",
      body: "Bagaimana cara merawat pashmina viscose modal?|Cuci tangan dengan air dingin, hindari pemutih, setrika suhu rendah, dan jemur di tempat teduh agar warna tetap lembut.||Berapa lama pesanan dikirim?|Pesanan dikemas dalam 1 sampai 2 hari kerja setelah pembayaran terverifikasi, lalu dikirim sesuai ekspedisi pilihanmu.||Apakah bisa mengajukan retur?|Bisa, maksimal 7 hari setelah pesanan berstatus Diterima, dengan menyertakan alasan dan foto produk.||Metode pembayaran apa saja yang tersedia?|Transfer bank, QRIS, dan virtual account. Semua metode aktif tampil di halaman Checkout dan Pembayaran.||Apakah bisa mengambil pesanan di toko?|Bisa, pilih Ambil Sendiri di Toko saat checkout bila opsi itu diaktifkan admin.",
    },
    {
      key: "terms",
      title: "Syarat dan Ketentuan",
      body: "Dengan berbelanja di Dindelion Hijab, kamu menyetujui aturan pembelian, pembayaran, pengiriman, dan retur yang berlaku. Pesanan diproses setelah pembayaran terverifikasi. Harga dapat berubah tanpa pemberitahuan, namun harga pesanan yang sudah dibuat tidak berubah. Retur diterima sesuai kebijakan yang tercantum, dan setiap sengketa diselesaikan secara musyawarah.",
    },
    {
      key: "privacy",
      title: "Kebijakan Privasi",
      body: "Kami menggunakan data pribadimu hanya untuk memproses pesanan, mengirim notifikasi, dan menjawab pertanyaanmu. Data pribadi hanya dapat dilihat oleh pemilik akun dan admin. Kami tidak menjual atau membagikan datamu kepada pihak ketiga, kecuali kepada penyedia layanan pembayaran dan pengiriman yang diperlukan untuk memenuhi pesananmu.",
    },
    {
      key: "paymentInfo",
      title: "Informasi dan Panduan Pembayaran",
      body: "Pilih bank pada halaman Pembayaran lalu sistem menampilkan Nomor Virtual Account, nominal, petunjuk pembayaran, dan batas waktu secara otomatis. Pembayaran Virtual Account diverifikasi otomatis oleh payment gateway resmi, jadi kamu tidak perlu mengunggah bukti transfer. Status pembayaran langsung tersinkron dengan pesanan, stok, dan keuangan. Selesaikan pembayaran sebelum batas waktu agar pesanan tidak dibatalkan.",
    },
    {
      key: "shippingInfo",
      title: "Informasi dan Panduan Pengiriman",
      body: "Ongkos kirim dihitung berdasarkan berat dan tujuan. Pesanan dikemas dalam 1 sampai 2 hari kerja setelah pembayaran terverifikasi dan disetujui admin. Setelah pengiriman JNE dibuat, nomor resi resmi tampil otomatis di halaman Track Order dan status perjalanan paket ikut tersinkron. Kamu juga dapat memilih Ambil Sendiri di Toko bila opsi itu aktif.",
    },
    {
      key: "collectionsIntro",
      title: "Pengantar Collections",
      body: "Setiap koleksi Dindelion Hijab punya cerita dan tanggal launching sendiri. Jelajahi koleksi yang dirancang dengan nuansa Modern Romantic untuk menemukan warna dan gaya favoritmu.",
    },
  ];
  for (const block of blocks) {
    await prisma.contentBlock.upsert({
      where: { key: block.key },
      update: { title: block.title, body: block.body, status: "PUBLISHED" },
      create: { ...block, status: "PUBLISHED" },
    });
  }

  // Pengaturan toko dan kontak.
  await prisma.siteSetting.upsert({
    where: { key: "store" },
    update: {},
    create: {
      key: "store",
      value: {
        name: "Dindelion Hijab (uji)",
        address: "Kecamatan Contoh, Kota Contoh (uji)",
        whatsapp: "085882076908",
        email: "dindelionhijab@gmail.com",
        instagram: "https://www.instagram.com/dindelionhijab?fqnt=MXExMXdrbWtuZjNsNA==",
        tiktok: "https://www.tiktok.com/@dindelionhijab?_r=1&_t=ZS-9CALiqMkVJF",
      },
    },
  });
  await prisma.siteSetting.upsert({
    where: { key: "payment" },
    update: {},
    create: {
      key: "payment",
      value: { qris: true, va: true, transfer: true, ewallet: false },
    },
  });
  await prisma.siteSetting.upsert({
    where: { key: "shipping" },
    update: {},
    create: {
      key: "shipping",
      value: { jne: true, sic: true, jnt: false },
    },
  });

  // Supplier dan batch contoh.
  const supplier1 = await prisma.supplier.upsert({
    where: { id: "sup-contoh-1" },
    update: {},
    create: {
      id: "sup-contoh-1",
      name: "Supplier Kain Contoh (uji)",
      contact: "Bagian Produksi (uji)",
      phone: "0800XXXXXXXX",
      price: 62000,
      moq: 100,
      leadTimeDays: 14,
      qualityScore: 4,
    },
  });
  await prisma.supplier.upsert({
    where: { id: "sup-contoh-2" },
    update: {},
    create: {
      id: "sup-contoh-2",
      name: "Supplier Konveksi Contoh (uji)",
      contact: "Bagian Jahit (uji)",
      phone: "0800XXXXXXXX",
      price: 68000,
      moq: 60,
      leadTimeDays: 10,
      qualityScore: 5,
    },
  });

  const batchExists = await prisma.productionBatch.findUnique({ where: { code: "BATCH-2026-001" } });
  if (!batchExists) {
    await prisma.productionBatch.create({
      data: {
        code: "BATCH-2026-001",
        productId: product.id,
        supplierId: supplier1.id,
        qtyOrdered: 120,
        qtyReceived: 120,
        qtyPassedQc: 116,
        qcStatus: "LOLOS",
        status: "SELESAI",
        costMaterial: 6200000,
        costLabel: 480000,
        costHangtag: 240000,
        costPackaging: 360000,
        costOther: 120000,
      },
    });
  }

  // HPP snapshot per varian.
  const hppUnit = Math.round(7400000 / 120);
  for (const variant of product.variants) {
    const exists = await prisma.hppSnapshot.findFirst({ where: { variantId: variant.id } });
    if (!exists) {
      await prisma.hppSnapshot.create({ data: { variantId: variant.id, hppUnit } });
    }
  }

  // Modal awal.
  const capitalExists = await prisma.capital.findFirst();
  if (!capitalExists) {
    await prisma.capital.create({
      data: {
        date: new Date("2026-11-01T00:00:00.000Z"),
        amount: 25000000,
        note: "Setoran modal (uji)",
        isDemo: true,
      },
    });
  }

  console.log("Seed selesai: kategori, koleksi, 4 produk, slide, konten, pengaturan, supplier, batch.");

  void categoryBergo;
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
