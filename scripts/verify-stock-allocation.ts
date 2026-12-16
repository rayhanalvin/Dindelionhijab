import { PrismaClient } from "@prisma/client";
import { transitionOrderStatus } from "../src/lib/order-status";

/**
 * Uji nyata alokasi stok: pesanan PENDING_PAYMENT menahan stok sebagai
 * reserved, lalu saat PAID reserved berpindah ke terjual -- TIDAK ganda.
 * Semua data uji dihapus kembali di akhir sehingga database tetap bersih.
 */
async function main() {
  const prisma = new PrismaClient();
  const suffix = Date.now().toString().slice(-6);

  const product = await prisma.product.findFirst({
    where: { status: "PUBLISHED" },
    include: { variants: true },
  });
  if (!product || product.variants.length === 0) {
    console.log("LEWATI: tidak ada produk untuk diuji.");
    await prisma.$disconnect();
    return;
  }
  const variant = product.variants[0];

  const before = { stokSiap: variant.stokSiap, reserved: variant.reserved, terjual: variant.terjual };
  console.log("SEBELUM:", JSON.stringify(before));

  const order = await prisma.order.create({
    data: {
      orderNumber: `DH-TEST-${suffix}`,
      status: "PENDING_PAYMENT",
      isDemo: true,
      subtotal: 100000,
      total: 100000,
      recipientName: "Uji Stok",
      whatsapp: "0800000000",
      fullAddress: "Alamat uji",
      city: "Kota Uji",
      province: "Provinsi Uji",
      postalCode: "40000",
      items: {
        create: {
          variantId: variant.id,
          productName: product.name,
          colorName: variant.colorName,
          sku: variant.sku,
          unitPrice: 100000,
          qty: 2,
          hppSnapshot: 50000,
          lineTotal: 200000,
        },
      },
    },
  });

  // Checkout menahan stok sebagai reserved.
  await prisma.variant.update({
    where: { id: variant.id },
    data: { reserved: { increment: 2 } },
  });
  const afterReserve = await prisma.variant.findUnique({ where: { id: variant.id } });
  console.log("SETELAH RESERVASI:", `reserved=${afterReserve?.reserved} terjual=${afterReserve?.terjual}`);

  // Webhook membayar -> alokasi reserved ke terjual.
  const result = await transitionOrderStatus(order.id, "PAID");
  console.log("TRANSISI PAID:", result.ok ? "ok" : result.message);
  const afterPaid = await prisma.variant.findUnique({ where: { id: variant.id } });
  console.log("SETELAH PAID:", `reserved=${afterPaid?.reserved} terjual=${afterPaid?.terjual}`);

  const reservedOk = afterPaid!.reserved === before.reserved;
  const soldOk = afterPaid!.terjual === before.terjual + 2;
  const stockOk = afterPaid!.stokSiap === before.stokSiap;

  // Panggil PAID lagi: harus ditolak (tidak ada dobel alokasi).
  const again = await transitionOrderStatus(order.id, "PAID");
  const afterAgain = await prisma.variant.findUnique({ where: { id: variant.id } });
  const noDouble = afterAgain!.terjual === afterPaid!.terjual;

  console.log("PAID ulang ditolak:", !again.ok);
  console.log("Tidak ada alokasi ganda:", noDouble);

  // Bersihkan data uji.
  await prisma.stockMovement.deleteMany({ where: { refId: order.orderNumber } });
  await prisma.notification.deleteMany({ where: { title: { contains: order.orderNumber } } });
  await prisma.orderEvent.deleteMany({ where: { orderId: order.id } });
  await prisma.orderItem.deleteMany({ where: { orderId: order.id } });
  await prisma.order.delete({ where: { id: order.id } });
  await prisma.variant.update({
    where: { id: variant.id },
    data: { reserved: before.reserved, terjual: before.terjual, stokSiap: before.stokSiap },
  });

  const cleanup = await prisma.variant.findUnique({ where: { id: variant.id } });
  const cleanOk = cleanup!.reserved === before.reserved && cleanup!.terjual === before.terjual;

  await prisma.$disconnect();

  if (!reservedOk || !soldOk || !stockOk || !noDouble || !cleanOk) {
    console.error("HASIL: GAGAL");
    process.exit(1);
  }
  console.log("HASIL: ALOKASI_STOK_OK");
}

void main();
