import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/api";
import { requireUser } from "@/lib/current-user";
import { checkoutSchema } from "@/lib/validation";
import { createOrder } from "@/lib/orders";
import { prisma } from "@/lib/prisma";
import { notifyAdmins, sendOrderConfirmation } from "@/lib/notify";
import { checkRateLimit } from "@/lib/rate-limit";
import { virtualAccountReady } from "@/lib/payment-methods";

/** Buat pesanan dengan validasi stok dan harga di server (Bab 6 bagian O). */
export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const limit = await checkRateLimit(`checkout:${user.id}`, 20, 60 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { ok: false, message: "Terlalu banyak percobaan checkout. Coba lagi nanti." },
        { status: 429 },
      );
    }

    const body = (await request.json()) as Record<string, unknown>;
    const input = checkoutSchema.parse(body);

    // Pesanan Ambil di Toko tidak memerlukan metode gateway, dan pembayaran
    // dikonfirmasi admin saat pelanggan datang membayar/menyelesaikan pesanan.
    if (input.fulfillment !== "PICKUP") {
      const readiness = await virtualAccountReady();
      if (!readiness.ready) {
      const message =
        readiness.reason === "no-method"
          ? "Metode pembayaran Virtual Account belum tersedia. Silakan hubungi Customer Care kami."
          : "Pembayaran Virtual Account sedang disiapkan. Silakan hubungi Customer Care kami.";
        return NextResponse.json({ ok: false, message }, { status: 409 });
      }
    }


    const bagItems = await prisma.bagItem.findMany({
      where: { userId: user.id, selected: true },
      select: { variantId: true, qty: true },
    });
    if (bagItems.length === 0) {
      return NextResponse.json(
        { ok: false, message: "Pilih minimal satu produk di Shopping Bag." },
        { status: 400 },
      );
    }

    const result = await createOrder(user.id, input, bagItems);
    if (!result.ok) {
      return NextResponse.json({ ok: false, message: result.message }, { status: 400 });
    }

    // Notifikasi admin dan email konfirmasi pelanggan (Task 3.4, 3.5).
    await notifyAdmins({
      type: "ORDER",
      title: `Pesanan baru ${result.result.orderNumber}`,
      body: input.fulfillment === "PICKUP"
        ? "Pesanan Ambil di Toko menunggu diproses dan pembayaran saat pengambilan."
        : "Pesanan menunggu pembayaran sebelum 24 jam.",
    });
    await sendOrderConfirmation(result.result.orderNumber);

    return NextResponse.json({ ok: true, ...result.result });
  } catch (error) {
    return errorResponse(error);
  }
}
