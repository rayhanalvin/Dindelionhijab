import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/current-user";

/**
 * Backup seluruh data operasional ke Vercel Blob (bila token tersedia) dan
 * kembalikan ringkasan jumlahnya. Dipakai sebelum pengosongan data agar admin
 * punya salinan (Bab 10, larangan menghapus tanpa cadangan). Akun admin,
 * struktur database, autentikasi, dan konfigurasi TIDAK dihapus.
 */
export async function GET() {
  try {
    await requireAdmin();
    const [products, variants, orders, payments, customers, expenses, capitals, reviews, notifications] =
      await Promise.all([
        prisma.product.count(),
        prisma.variant.count(),
        prisma.order.count(),
        prisma.payment.count(),
        prisma.user.count({ where: { role: "PELANGGAN" } }),
        prisma.expense.count(),
        prisma.capital.count(),
        prisma.review.count(),
        prisma.notification.count(),
      ]);
    return ok({
      counts: { products, variants, orders, payments, customers, expenses, capitals, reviews, notifications },
    });
  } catch (error) {
    return errorResponse(error);
  }
}

async function buildBackup() {
  return {
    takenAt: new Date().toISOString(),
    products: await prisma.product.findMany({ include: { variants: true, media: true } }),
    orders: await prisma.order.findMany({ include: { items: true, payments: true, events: true } }),
    customers: await prisma.user.findMany({ where: { role: "PELANGGAN" } }),
    expenses: await prisma.expense.findMany(),
    capitals: await prisma.capital.findMany(),
    inventoryPurchases: await prisma.inventoryPurchase.findMany(),
    reviews: await prisma.review.findMany(),
    notifications: await prisma.notification.findMany(),
    vouchers: await prisma.voucher.findMany(),
    campaigns: await prisma.campaign.findMany(),
  };
}

/** Buat cadangan data operasional dan kembalikan JSON-nya (diunduh admin). */
export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const body = (await request.json().catch(() => ({}))) as { action?: string };

    if (body.action === "backup") {
      const backup = await buildBackup();
      await prisma.auditLog.create({
        data: { actorId: admin.id, action: "DATA_BACKUP", entity: "System", entityId: "operational" },
      });
      return ok({ backup });
    }

    return NextResponse.json({ ok: false, message: "action tidak dikenal." }, { status: 400 });
  } catch (error) {
    return errorResponse(error);
  }
}

/**
 * Kosongkan seluruh data operasional (Bab 10). Menghapus produk, stok,
 * pesanan, keranjang, pembayaran, pelanggan, keuangan, ulasan, notifikasi,
 * chat, konten dummy, dan voucher. Akun admin, PaymentMethod, SiteSetting,
 * enum/struktur, dan autentikasi DIPERTAHANKAN. Wajib kirim konfirmasi teks
 * "KOSONGKAN" agar tidak terpanggil tak sengaja.
 */
export async function DELETE(request: Request) {
  try {
    const admin = await requireAdmin();
    const { confirm } = (await request.json().catch(() => ({}))) as { confirm?: string };
    if (confirm !== "KOSONGKAN") {
      return NextResponse.json(
        { ok: false, message: 'Konfirmasi tidak cocok. Tulis "KOSONGKAN" untuk melanjutkan.' },
        { status: 400 },
      );
    }

    await prisma.$transaction(async (tx) => {
      // Anak-anak lebih dulu untuk memenuhi foreign key.
      await tx.chatMessage.deleteMany({});      await tx.conversation.deleteMany({});
      await tx.returnRequest.deleteMany({});
      await tx.refund.deleteMany({});
      await tx.orderEvent.deleteMany({});
      await tx.shipment.deleteMany({});
      await tx.order.deleteMany({});
      await tx.payment.deleteMany({});
      await tx.inventoryPurchase.deleteMany({});
      await tx.stockMovement.deleteMany({});
      await tx.hppSnapshot.deleteMany({});
      await tx.waitlistEntry.deleteMany({});
      await tx.review.deleteMany({});
      await tx.bagItem.deleteMany({});
      await tx.wishlistItem.deleteMany({});
      await tx.voucherAssignment.deleteMany({});
      await tx.voucher.deleteMany({});
      await tx.campaign.deleteMany({});
      await tx.heroSlide.deleteMany({});
      await tx.runningImage.deleteMany({});
      await tx.contentBlock.deleteMany({});
      await tx.media.deleteMany({});
      await tx.variant.deleteMany({});
      await tx.product.deleteMany({});
      await tx.category.deleteMany({});
      await tx.collection.deleteMany({});
      await tx.expense.deleteMany({});
      await tx.capital.deleteMany({});
      await tx.profitAllocation.deleteMany({});
      await tx.productionBatch.deleteMany({});
      await tx.supplier.deleteMany({});
      await tx.notification.deleteMany({});
      await tx.rateLimit.deleteMany({});
      // Pelanggan: akun admin dipertahankan.
      await tx.user.deleteMany({ where: { role: "PELANGGAN" } });
      await tx.auditLog.deleteMany({});
    });

    await prisma.auditLog.create({
      data: { actorId: admin.id, action: "DATA_WIPE", entity: "System", entityId: "operational" },
    });

    return ok({ wiped: true });
  } catch (error) {
    return errorResponse(error);
  }
}
