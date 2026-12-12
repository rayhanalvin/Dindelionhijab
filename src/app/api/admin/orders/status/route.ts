import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/current-user";
import { transitionOrderStatus } from "@/lib/order-status";
import type { OrderStatus } from "@prisma/client";
import { z } from "zod";

const bodySchema = z.object({
  orderNumber: z.string().min(1),
  to: z.enum([
    "PAID",
    "PROCESSING",
    "PACKED",
    "SHIPPED",
    "DELIVERED",
    "COMPLETED",
    "CANCELLED",
    "RETURN",
    "REFUNDED",
  ]),
  resi: z.string().trim().optional(),
  note: z.string().trim().max(500).optional(),
});

/** Ubah status pesanan dengan urutan yang dijaga (Bab 6 bagian Q dan U). */
export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const data = bodySchema.parse(await request.json());

    const order = await prisma.order.findUnique({ where: { orderNumber: data.orderNumber } });
    if (!order) {
      return NextResponse.json({ ok: false, message: "Pesanan tidak ditemukan." }, { status: 404 });
    }

    const result = await transitionOrderStatus(order.id, data.to as OrderStatus, {
      resi: data.resi,
      note: data.note,
      actorId: admin.id,
    });
    if (!result.ok) {
      return NextResponse.json({ ok: false, message: result.message }, { status: 400 });
    }

    await prisma.auditLog.create({
      data: {
        actorId: admin.id,
        action: "ORDER_STATUS_UPDATE",
        entity: "Order",
        entityId: order.orderNumber,
        before: { status: order.status },
        after: { status: data.to },
      },
    });

    return ok({ status: data.to });
  } catch (error) {
    return errorResponse(error);
  }
}
