import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse } from "@/lib/api";
import { requireUser } from "@/lib/current-user";

/**
 * Daftar pesanan milik pelanggan beserta status pembayaran terakhir, dipakai
 * tab Belum Dibayar dan Riwayat Transaksi pada Shopping Bag (Bab 6 bagian N).
 */
export async function GET() {
  try {
    const user = await requireUser();
    const orders = await prisma.order.findMany({
      where: user.role === "ADMIN" ? {} : { userId: user.id },
      include: {
        items: true,
        payments: { orderBy: { createdAt: "desc" }, take: 1 },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    return NextResponse.json({
      ok: true,
      orders: orders.map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        status: o.status,
        fulfillment: o.fulfillment,
        total: o.total,
        createdAt: o.createdAt.toISOString(),
        paymentDueAt: o.paymentDueAt?.toISOString() ?? null,
        paymentStatus: o.payments[0]?.status ?? null,
        methodLabel: o.payments[0]?.methodLabel ?? null,
        items: o.items.map((i) => ({
          id: i.id,
          productName: i.productName,
          colorName: i.colorName,
          sku: i.sku,
          unitPrice: i.unitPrice,
          qty: i.qty,
          lineTotal: i.lineTotal,
        })),
      })),
    });
  } catch (error) {
    return errorResponse(error);
  }
}
