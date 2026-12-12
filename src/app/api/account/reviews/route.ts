import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse, ok } from "@/lib/api";
import { requireUser } from "@/lib/current-user";
import { reviewSchema } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";

/** Ulasan hanya untuk item pesanan Completed milik pengguna (Bab 6 bagian R). */
export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const ip = request.headers.get("x-forwarded-for") ?? user.id;
    const limit = await checkRateLimit(`review:${ip}`, 10, 60 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json({ ok: false, message: "Terlalu banyak ulasan. Coba lagi nanti." }, { status: 429 });
    }

    const data = reviewSchema.parse(await request.json());

    const orderItem = await prisma.orderItem.findUnique({
      where: { id: data.orderItemId },
      include: { order: true, review: true },
    });
    if (!orderItem || orderItem.order.userId !== user.id) {
      return NextResponse.json({ ok: false, message: "Item pesanan tidak ditemukan." }, { status: 404 });
    }
    if (orderItem.order.status !== "COMPLETED") {
      return NextResponse.json({ ok: false, message: "Ulasan hanya untuk pesanan yang sudah Completed." }, { status: 400 });
    }
    if (orderItem.review) {
      return NextResponse.json({ ok: false, message: "Item ini sudah pernah diulas." }, { status: 400 });
    }

    const variant = await prisma.variant.findUnique({ where: { id: orderItem.variantId } });
    if (!variant) return NextResponse.json({ ok: false, message: "Produk tidak ditemukan." }, { status: 404 });

    await prisma.review.create({
      data: {
        userId: user.id,
        productId: variant.productId,
        orderItemId: orderItem.id,
        rating: data.rating,
        body: data.body,
        photos: data.photos,
        isApproved: false,
      },
    });

    return ok({});
  } catch (error) {
    return errorResponse(error);
  }
}
