import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

/**
 * Data contoh/simulasi untuk seluruh fitur (Bab 9).
 *
 * Aturan penting:
 * - Semua entri ditandai `isDemo: true` (Order, Expense, Capital, Product, User)
 *   atau diberi awalan "(contoh)" pada nama/email untuk model yang belum punya
 *   kolom penanda (Collection, Campaign, Voucher, dll).
 * - Data bertanda isDemo TIDAK dihitung pada laporan keuangan aktual
 *   (lihat finance-reports.ts dan admin-queries.ts).
 * - Jalankan dengan: npx tsx prisma/seed-demo.ts
 * - Hapus kapan saja dengan: npx tsx prisma/seed-demo.ts --clean
 *
 * Tidak ada angka palsu yang menyesatkan. Angka di halaman publik tetap dari
 * data aktual; ini murni contoh untuk latihan admin.
 */
const DEMO_TAG = "(contoh)";

async function clean() {
  // Hapus data contoh saja, tanpa menyentuh data bisnis aktual.
  const demoOrders = await prisma.order.findMany({ where: { isDemo: true }, select: { id: true } });
  const orderIds = demoOrders.map((o) => o.id);
  if (orderIds.length > 0) {
    await prisma.orderEvent.deleteMany({ where: { orderId: { in: orderIds } } });
    await prisma.orderItem.deleteMany({ where: { orderId: { in: orderIds } } });
    await prisma.payment.deleteMany({ where: { orderId: { in: orderIds } } });
    await prisma.order.deleteMany({ where: { id: { in: orderIds } } });
  }

  const demoUsers = await prisma.user.findMany({ where: { isDemo: true }, select: { id: true } });
  const userIds = demoUsers.map((u) => u.id);
  if (userIds.length > 0) {
    await prisma.notification.deleteMany({ where: { userId: { in: userIds } } });
    await prisma.wishlistItem.deleteMany({ where: { userId: { in: userIds } } });
    await prisma.bagItem.deleteMany({ where: { userId: { in: userIds } } });
    await prisma.address.deleteMany({ where: { userId: { in: userIds } } });
    await prisma.user.deleteMany({ where: { id: { in: userIds } } });
  }

  await prisma.expense.deleteMany({ where: { isDemo: true } });
  await prisma.capital.deleteMany({ where: { isDemo: true } });

  const demoProducts = await prisma.product.findMany({ where: { isDemo: true }, select: { id: true } });
  const productIds = demoProducts.map((p) => p.id);
  if (productIds.length > 0) {
    await prisma.media.deleteMany({ where: { productId: { in: productIds } } });
    const variants = await prisma.variant.findMany({ where: { productId: { in: productIds } }, select: { id: true } });
    const variantIds = variants.map((v) => v.id);
    if (variantIds.length > 0) {
      await prisma.hppSnapshot.deleteMany({ where: { variantId: { in: variantIds } } });
      await prisma.stockMovement.deleteMany({ where: { variantId: { in: variantIds } } });
      await prisma.inventoryPurchase.deleteMany({ where: { variantId: { in: variantIds } } });
      await prisma.waitlistEntry.deleteMany({ where: { variantId: { in: variantIds } } });
      await prisma.variant.deleteMany({ where: { id: { in: variantIds } } });
    }
    await prisma.product.deleteMany({ where: { id: { in: productIds } } });
  }

  await prisma.campaign.deleteMany({ where: { name: { contains: DEMO_TAG } } });
  await prisma.voucher.deleteMany({ where: { code: { startsWith: "CONTOH" } } });
  await prisma.collection.deleteMany({ where: { name: { contains: DEMO_TAG } } });
  await prisma.notification.deleteMany({ where: { title: { contains: DEMO_TAG } } });

  console.log("Data contoh dibersihkan.");
}

async function main() {
  if (process.argv.includes("--clean")) {
    await clean();
    return;
  }

  const care =
    "Cuci tangan dengan air dingin. Jangan gunakan pemutih. Setrika suhu rendah. Jemur di tempat teduh.";

  // Koleksi contoh
  const collection = await prisma.collection.upsert({
    where: { slug: "koleksi-contoh" },
    update: {},
    create: {
      name: `Everyday Soft ${DEMO_TAG}`,
      slug: "koleksi-contoh",
      description: "Koleksi contoh untuk latihan pengelolaan sebelum koleksi asli diluncurkan.",
      heroImage: "",
      launchDate: new Date("2026-12-01T00:00:00.000Z"),
      status: "DRAFT",
    },
  });

  const category = await prisma.category.upsert({
    where: { slug: "pashmina" },
    update: {},
    create: { name: "Pashmina", slug: "pashmina" },
  });

  // Produk contoh
  const product = await prisma.product.upsert({
    where: { slug: "pashmina-contoh-rose" },
    update: {},
    create: {
      code: "DH-CONTOH-1",
      name: `Pashmina Soft Rose ${DEMO_TAG}`,
      slug: "pashmina-contoh-rose",
      description:
        "Produk contoh dengan jatuh kain lembut. Dipakai admin untuk melatih alur kerja sebelum produk asli diunggah.",
      material: "Viscose Modal 100%",
      size: "175 x 75 cm",
      texture: "Halus dengan kilau matte",
      draping: "Jatuh lembut dan mudah dibentuk",
      finishing: "Jahit tepi rapi",
      careInstructions: care,
      packaging: "Box kraft dengan kartu perawatan",
      weightGram: 180,
      basePrice: 129000,
      promoPrice: 109000,
      isFeatured: false,
      status: "DRAFT",
      isDemo: true,
      seoTitle: `Contoh produk Dindelion Hijab`,
      seoDescription: "Contoh produk untuk latihan.",
      categoryId: category.id,
      collectionId: collection.id,
      variants: {
        create: [
          {
            colorName: "Soft Rose",
            colorHex: "#EBCBD7",
            sku: "DH-CONTOH-SR-STD",
            price: 129000,
            promoPrice: 109000,
            stokSiap: 20,
            minimum: 5,
          },
          {
            colorName: "Mocha",
            colorHex: "#594039",
            sku: "DH-CONTOH-MC-STD",
            price: 129000,
            stokSiap: 15,
            minimum: 5,
          },
        ],
      },
    },
    include: { variants: true },
  });

  for (const variant of product.variants) {
    const existing = await prisma.media.findFirst({ where: { variantId: variant.id } });
    if (!existing) {
      await prisma.media.create({
        data: {
          productId: product.id,
          variantId: variant.id,
          url: "",
          type: "image",
          altText: `Foto produk contoh warna ${variant.colorName}`,
          sortOrder: 0,
        },
      });
    }
    const hpp = await prisma.hppSnapshot.findFirst({ where: { variantId: variant.id } });
    if (!hpp) {
      await prisma.hppSnapshot.create({ data: { variantId: variant.id, hppUnit: 62000 } });
    }
  }

  // Pelanggan contoh
  const passwordHash = await bcrypt.hash("contoh123", 12);
  const customer = await prisma.user.upsert({
    where: { email: "pelanggan.contoh@dindelion.test" },
    update: { isDemo: true },
    create: {
      email: "pelanggan.contoh@dindelion.test",
      username: "pelanggancontoh",
      name: `Rania Putri ${DEMO_TAG}`,
      whatsapp: "08001234567",
      role: "PELANGGAN",
      emailVerified: new Date(),
      usernameLocked: true,
      passwordHash,
      isDemo: true,
    },
  });

  // Pesanan contoh (satu selesai, satu menunggu pembayaran)
  const variant0 = product.variants[0];
  const variant1 = product.variants[1];

  const existingOrder = await prisma.order.findUnique({ where: { orderNumber: "DH-CONTOH-0001" } });
  if (!existingOrder) {
    const completed = await prisma.order.create({
      data: {
        orderNumber: "DH-CONTOH-0001",
        userId: customer.id,
        channel: "WEBSITE",
        status: "COMPLETED",
        subtotal: 218000,
        shippingFee: 18000,
        total: 236000,
        recipientName: `Rania Putri ${DEMO_TAG}`,
        whatsapp: "08001234567",
        fullAddress: "Jl. Contoh No. 10",
        city: "Bandung",
        province: "Jawa Barat",
        postalCode: "40111",
        courier: "JNE",
        courierService: "REG",
        isDemo: true,
        paidAt: new Date("2026-12-02T10:00:00.000Z"),
        completedAt: new Date("2026-12-06T10:00:00.000Z"),
        items: {
          create: [
            {
              variantId: variant0.id,
              productName: product.name,
              colorName: variant0.colorName,
              sku: variant0.sku,
              unitPrice: 109000,
              qty: 1,
              hppSnapshot: 62000,
              lineTotal: 109000,
            },
            {
              variantId: variant1.id,
              productName: product.name,
              colorName: variant1.colorName,
              sku: variant1.sku,
              unitPrice: 109000,
              qty: 1,
              hppSnapshot: 62000,
              lineTotal: 109000,
            },
          ],
        },
      },
    });

    await prisma.order.create({
      data: {
        orderNumber: "DH-CONTOH-0002",
        userId: customer.id,
        channel: "WEBSITE",
        status: "PENDING_PAYMENT",
        subtotal: 109000,
        shippingFee: 18000,
        total: 127000,
        recipientName: `Rania Putri ${DEMO_TAG}`,
        whatsapp: "08001234567",
        fullAddress: "Jl. Contoh No. 10",
        city: "Bandung",
        province: "Jawa Barat",
        postalCode: "40111",
        isDemo: true,
        paymentDueAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        items: {
          create: [
            {
              variantId: variant0.id,
              productName: product.name,
              colorName: variant0.colorName,
              sku: variant0.sku,
              unitPrice: 109000,
              qty: 1,
              hppSnapshot: 62000,
              lineTotal: 109000,
            },
          ],
        },
      },
    });

    void completed;
  }

  // Keuangan contoh
  const capitalExists = await prisma.capital.findFirst({ where: { isDemo: true } });
  if (!capitalExists) {
    await prisma.capital.create({
      data: {
        date: new Date("2026-11-15T00:00:00.000Z"),
        amount: 5000000,
        note: `Setoran modal ${DEMO_TAG}`,
        isDemo: true,
      },
    });
  }

  const expenseExists = await prisma.expense.findFirst({ where: { isDemo: true } });
  if (!expenseExists) {
    await prisma.expense.createMany({
      data: [
        { date: new Date("2026-11-20T00:00:00.000Z"), category: "Operasional", amount: 350000, note: `Kemasan ${DEMO_TAG}`, isDemo: true },
        { date: new Date("2026-11-25T00:00:00.000Z"), category: "Marketing", amount: 500000, note: `Iklan ${DEMO_TAG}`, isDemo: true },
        { date: new Date("2026-12-01T00:00:00.000Z"), category: "Operasional", amount: 200000, note: `Ongkir sampel ${DEMO_TAG}`, isDemo: true },
      ],
    });
  }

  // Marketing: kampanye dan voucher contoh
  const campaignExists = await prisma.campaign.findFirst({ where: { name: { contains: DEMO_TAG } } });
  if (!campaignExists) {
    await prisma.campaign.create({
      data: {
        name: `Rilis Koleksi ${DEMO_TAG}`,
        type: "Launch",
        description: "Kampanye contoh untuk melatih pencatatan pemasaran.",
        startAt: new Date("2026-12-01T00:00:00.000Z"),
        endAt: new Date("2026-12-31T00:00:00.000Z"),
        isActive: true,
      },
    });
  }

  const voucherExists = await prisma.voucher.findUnique({ where: { code: "CONTOH10" } });
  if (!voucherExists) {
    await prisma.voucher.create({
      data: {
        code: "CONTOH10",
        type: "PERSEN",
        value: 10,
        minSpend: 100000,
        quota: 50,
        scope: "PUBLIK",
        startAt: new Date("2026-12-01T00:00:00.000Z"),
        endAt: new Date("2026-12-31T00:00:00.000Z"),
        isActive: true,
      },
    });
  }

  // Waitlist contoh
  const waitlistExists = await prisma.waitlistEntry.findFirst({ where: { email: "waitlist.contoh@dindelion.test" } });
  if (!waitlistExists) {
    await prisma.waitlistEntry.create({
      data: { email: "waitlist.contoh@dindelion.test", variantId: variant1.id },
    });
  }

  // Notifikasi contoh
  await prisma.notification.create({
    data: {
      userId: customer.id,
      type: "info",
      title: `Pesanan contoh selesai ${DEMO_TAG}`,
      body: "Ini notifikasi contoh untuk memperlihatkan tampilan riwayat notifikasi pelanggan.",
    },
  });

  console.log("Data contoh siap. Hapus dengan: npx tsx prisma/seed-demo.ts --clean");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
