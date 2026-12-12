import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse, ok } from "@/lib/api";
import { requireUser } from "@/lib/current-user";
import { returnSchema } from "@/lib/validation";

/** Ajukan retur maksimal 7 hari setelah Delivered (Bab 6 bagian P dan S). */
export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const data = returnSchema.parse(await request.json());

    const order = await prisma.order.findFirst({
      where: { id: data.orderId, userId: user.id },
    });
    if (!order) {
      return NextResponse.json({ ok: false, message: "Pesanan tidak ditemukan." }, { status: 404 });
    }
    const baseDate = order.deliveredAt ?? order.completedAt;
    if (!baseDate) {
      return NextResponse.json(
        { ok: false, message: "Retur hanya bisa diajukan setelah pesanan berstatus Delivered." },
        { status: 400 },
      );
    }
    const days = (Date.now() - baseDate.getTime()) / 86400000;
    if (days > 7) {
      return NextResponse.json(
        { ok: false, message: "Pengajuan retur melebihi 7 hari setelah Delivered." },
        { status: 400 },
      );
    }

    await prisma.returnRequest.create({
      data: {
        orderId: order.id,
        userId: user.id,
        reason: data.reason,
        photos: data.photos,
        status: "DIAJUKAN",
      },
    });
    return ok({});
  } catch (error) {
    return errorResponse(error);
  }
}
