import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse } from "@/lib/api";
import { requireUser } from "@/lib/current-user";

/**
 * Status pembayaran dan detail Virtual Account sebuah pesanan (Bab 6 bagian P).
 * Dipakai halaman pembayaran untuk menampilkan kembali nomor VA setelah refresh
 * atau login ulang, serta tombol Cek Status Pembayaran. Hanya pemilik pesanan
 * (atau admin) yang dapat mengakses.
 */
export async function GET(request: Request) {
  try {
    const user = await requireUser();
    const url = new URL(request.url);
    const orderNumber = url.searchParams.get("orderNumber") ?? "";
    if (!orderNumber) {
      return NextResponse.json({ ok: false, message: "Nomor pesanan wajib diisi." }, { status: 400 });
    }

    const order = await prisma.order.findFirst({
      where: {
        orderNumber,
        ...(user.role === "ADMIN" ? {} : { userId: user.id }),
      },
      include: { payments: { orderBy: { createdAt: "desc" }, take: 1 } },
    });
    if (!order) {
      return NextResponse.json({ ok: false, message: "Pesanan tidak ditemukan." }, { status: 404 });
    }

    const payment = order.payments[0];
    const expired = payment?.expiredAt ?? order.paymentDueAt ?? null;
    const stillActive =
      payment?.status === "PENDING" && (!expired || expired > new Date());

    return NextResponse.json({
      ok: true,
      orderStatus: order.status,
      paymentStatus: payment?.status ?? "PENDING",
      total: order.total,
      expiredAt: expired ? expired.toISOString() : null,
      va:
        stillActive && payment?.accountNumber
          ? {
              bank: payment.methodLabel ?? "Virtual Account",
              accountNumber: payment.accountNumber,
              accountName: payment.accountName ?? payment.methodLabel ?? "Bank",
              instructions:
                `Transfer tepat ${order.total} ke nomor Virtual Account ${payment.accountNumber} sebelum batas waktu.`,
            }
          : null,
    });
  } catch (error) {
    return errorResponse(error);
  }
}
