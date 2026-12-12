import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse, ok } from "@/lib/api";
import { requireUser } from "@/lib/current-user";
import { paymentProofSchema } from "@/lib/validation";
import { notifyAdmins } from "@/lib/notify";

/**
 * Pelanggan mengirim bukti transfer manual untuk sebuah pesanan (Bab 6 C, P).
 * Pembayaran masuk status AWAITING_VERIFICATION (Menunggu Verifikasi) dan
 * admin menerima notifikasi. Status pesanan belum berubah sampai admin
 * memverifikasi; stok tetap tertahan sebagai reservasi (Bab 8).
 */
export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const data = paymentProofSchema.parse(await request.json());

    const order = await prisma.order.findFirst({
      where: {
        orderNumber: data.orderNumber,
        ...(user.role === "ADMIN" ? {} : { userId: user.id }),
      },
    });
    if (!order) {
      return NextResponse.json({ ok: false, message: "Pesanan tidak ditemukan." }, { status: 404 });
    }
    if (order.status !== "PENDING_PAYMENT") {
      return NextResponse.json(
        { ok: false, message: "Pesanan ini tidak menunggu pembayaran." },
        { status: 400 },
      );
    }

    const method = await prisma.paymentMethod.findUnique({ where: { id: data.paymentMethodId } });
    if (!method || !method.isActive) {
      return NextResponse.json({ ok: false, message: "Metode pembayaran tidak tersedia." }, { status: 400 });
    }

    // Snapshot nomor rekening dan nama pemilik pada transaksi agar perubahan
    // atau penghapusan rekening di kemudian hari tidak mengubah transaksi lama.
    const payment = await prisma.payment.upsert({
      where: { providerOrderId: order.orderNumber },
      update: {
        provider: "manual",
        method: method.type,
        methodLabel: method.provider,
        accountNumber: method.accountNumber,
        accountName: method.accountName,
        senderName: data.senderName,
        proofUrl: data.proofUrl,
        submittedAt: new Date(),
        status: "AWAITING_VERIFICATION",
      },
      create: {
        orderId: order.id,
        provider: "manual",
        providerOrderId: order.orderNumber,
        method: method.type,
        methodLabel: method.provider,
        accountNumber: method.accountNumber,
        accountName: method.accountName,
        senderName: data.senderName,
        proofUrl: data.proofUrl,
        submittedAt: new Date(),
        status: "AWAITING_VERIFICATION",
        grossAmount: order.total,
      },
    });

    await prisma.notification.create({
      data: {
        userId: user.id,
        type: "PAYMENT",
        title: `Bukti pembayaran ${order.orderNumber} diterima`,
        body: "Bukti transfermu sedang diverifikasi admin. Kami kabari setelah selesai.",
      },
    });

    await notifyAdmins({
      type: "PAYMENT",
      title: `Bukti transfer baru ${order.orderNumber}`,
      body: `${data.senderName} mengirim bukti transfer lewat ${method.provider}. Menunggu verifikasi.`,
    });

    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: "PAYMENT_PROOF_SUBMIT",
        entity: "Payment",
        entityId: payment.id,
        after: { orderNumber: order.orderNumber, method: method.provider },
      },
    });

    return ok({ status: payment.status });
  } catch (error) {
    return errorResponse(error);
  }
}
