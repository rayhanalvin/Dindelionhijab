import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/current-user";
import { refundMidtransTransaction, hasMidtransKey } from "@/lib/midtrans";
import { transitionOrderStatus } from "@/lib/order-status";

/** Refund penuh per pesanan lewat Admin Orders (Bab 6 bagian P dan U). */
export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const { orderNumber, reason } = (await request.json()) as { orderNumber?: string; reason?: string };
    if (!orderNumber) {
      return NextResponse.json({ ok: false, message: "orderNumber wajib ada." }, { status: 400 });
    }
    const order = await prisma.order.findUnique({
      where: { orderNumber },
      include: { payments: { orderBy: { createdAt: "desc" }, take: 1 } },
    });
    if (!order) {
      return NextResponse.json({ ok: false, message: "Pesanan tidak ditemukan." }, { status: 404 });
    }
    if (order.status !== "PAID" && order.status !== "RETURN" && order.status !== "DELIVERED" && order.status !== "COMPLETED") {
      return NextResponse.json({ ok: false, message: "Refund hanya untuk pesanan Paid atau Return." }, { status: 400 });
    }

    const payment = order.payments[0];
    let providerRefundId: string | null = null;

    if (hasMidtransKey() && payment) {
      const result = await refundMidtransTransaction(payment.providerOrderId, order.total, reason ?? "Refund per pesanan");
      if (!result.ok) {
        return NextResponse.json({ ok: false, message: result.message }, { status: 502 });
      }
      providerRefundId = result.refundId ?? null;
    }

    await prisma.$transaction(async (tx) => {
      await tx.refund.create({
        data: {
          orderId: order.id,
          amount: order.total,
          providerRefundId,
          status: hasMidtransKey() ? "SUCCESS" : "MANUAL",
        },
      });
      if (payment) {
        await tx.payment.update({ where: { id: payment.id }, data: { status: "REFUNDED" } });
      }
      await tx.auditLog.create({
        data: { actorId: admin.id, action: "ORDER_REFUND", entity: "Order", entityId: order.orderNumber, after: { amount: order.total, reason: reason ?? null } },
      });
    });

    await transitionOrderStatus(order.id, "REFUNDED", { actorId: admin.id });
    return ok({});
  } catch (error) {
    return errorResponse(error);
  }
}
