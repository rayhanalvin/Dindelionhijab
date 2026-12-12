import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/current-user";
import { transitionOrderStatus } from "@/lib/order-status";
import { z } from "zod";

const bodySchema = z.object({
  orderNumber: z.string().trim().min(1),
  decision: z.enum(["APPROVE", "REJECT"]),
  note: z.string().trim().max(500).optional(),
});

/**
 * Verifikasi pembayaran manual oleh admin (Bab 6 bagian C dan P).
 * APPROVE menandai Payment SETTLEMENT dan mengubah status pesanan ke PAID
 * lewat transitionOrderStatus agar alokasi stok, notifikasi, dan keuangan
 * tetap konsisten. REJECT menandai Payment FAILED dan pelanggan diberi tahu.
 */
export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const data = bodySchema.parse(await request.json());

    const order = await prisma.order.findUnique({
      where: { orderNumber: data.orderNumber },
      include: { payments: { orderBy: { createdAt: "desc" }, take: 1 } },
    });
    if (!order) {
      return NextResponse.json({ ok: false, message: "Pesanan tidak ditemukan." }, { status: 404 });
    }
    const payment = order.payments[0];
    if (!payment) {
      return NextResponse.json({ ok: false, message: "Belum ada pembayaran untuk pesanan ini." }, { status: 400 });
    }
    if (payment.status !== "AWAITING_VERIFICATION") {
      return NextResponse.json(
        { ok: false, message: "Pembayaran ini tidak menunggu verifikasi." },
        { status: 400 },
      );
    }

    if (data.decision === "APPROVE") {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: "SETTLEMENT", verifiedAt: new Date(), verifiedById: admin.id },
      });
      const result = await transitionOrderStatus(order.id, "PAID", {
        note: data.note ?? "Pembayaran transfer diverifikasi admin",
        actorId: admin.id,
      });
      if (!result.ok) {
        return NextResponse.json({ ok: false, message: result.message }, { status: 400 });
      }
    } else {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: "FAILED", verifiedAt: new Date(), verifiedById: admin.id },
      });
      if (order.userId) {
        await prisma.notification.create({
          data: {
            userId: order.userId,
            type: "PAYMENT",
            title: `Bukti pembayaran ${order.orderNumber} ditolak`,
            body: data.note ?? "Bukti transfer tidak dapat diverifikasi. Silakan unggah ulang bukti yang benar.",
          },
        });
      }
    }

    await prisma.auditLog.create({
      data: {
        actorId: admin.id,
        action: data.decision === "APPROVE" ? "PAYMENT_VERIFY_APPROVE" : "PAYMENT_VERIFY_REJECT",        entity: "Payment",
        entityId: payment.id,
        after: { orderNumber: order.orderNumber, note: data.note ?? null },
      },
    });

    return ok({ decision: data.decision });
  } catch (error) {
    return errorResponse(error);
  }
}
