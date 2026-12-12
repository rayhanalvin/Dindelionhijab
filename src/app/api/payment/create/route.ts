import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/api";
import { requireUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { createSnapTransaction, hasMidtransKey } from "@/lib/midtrans";

/** Buat transaksi Snap untuk sebuah pesanan milik pengguna (Bab 6 bagian P). */
export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const { orderNumber, paymentMethodId } = (await request.json()) as {
      orderNumber?: string;
      paymentMethodId?: string;
    };
    if (!orderNumber) {
      return NextResponse.json({ ok: false, message: "orderNumber wajib ada." }, { status: 400 });
    }
    const order = await prisma.order.findFirst({
      where: {
        orderNumber,
        ...(user.role === "ADMIN" ? {} : { userId: user.id }),
      },
      include: { items: true },
    });
    if (!order) {
      return NextResponse.json({ ok: false, message: "Pesanan tidak ditemukan." }, { status: 404 });
    }
    if (order.status !== "PENDING_PAYMENT") {
      return NextResponse.json({ ok: false, message: "Pesanan ini tidak menunggu pembayaran." }, { status: 400 });
    }

    // Metode manual (transfer bank dll) tidak memakai gateway: pelanggan
    // mengunggah bukti lewat /api/payment/submit.
    const method = paymentMethodId
      ? await prisma.paymentMethod.findUnique({ where: { id: paymentMethodId } })
      : null;
    if (method && method.type === "TRANSFER_MANUAL") {
      await prisma.payment.upsert({
        where: { providerOrderId: order.orderNumber },
        update: {
          provider: "manual",
          method: method.type,
          methodLabel: method.provider,
          accountNumber: method.accountNumber,
          accountName: method.accountName,
        },
        create: {
          orderId: order.id,
          provider: "manual",
          providerOrderId: order.orderNumber,
          method: method.type,
          methodLabel: method.provider,
          accountNumber: method.accountNumber,
          accountName: method.accountName,
          status: "PENDING",
          grossAmount: order.total,
        },
      });
      return NextResponse.json({
        ok: true,
        mode: "proof",
        message: "Silakan transfer ke rekening tujuan lalu unggah bukti pembayaran.",
      });
    }

    if (!hasMidtransKey()) {
      // Mode uji: kunci belum diisi, kembalikan instruksi manual.
      const payment = await prisma.payment.upsert({
        where: { providerOrderId: order.orderNumber },
        update: {},
        create: {
          orderId: order.id,
          provider: "midtrans",
          providerOrderId: order.orderNumber,
          status: "PENDING",
          grossAmount: order.total,
        },
      });
      return NextResponse.json({
        ok: true,
        mode: "manual",
        paymentId: payment.id,
        message: "MIDTRANS_SERVER_KEY belum diisi. Tampilkan instruksi pembayaran manual.",
        total: order.total,
      });
    }

    const snap = await createSnapTransaction({
      orderId: order.orderNumber,
      grossAmount: order.total,
      customerName: order.recipientName,
      customerEmail: user.email,
      items: order.items.map((i) => ({
        id: i.sku,
        name: i.productName,
        price: i.unitPrice,
        quantity: i.qty,
      })),
    });
    if (!snap.ok) {
      return NextResponse.json({ ok: false, message: snap.message }, { status: 502 });
    }

    await prisma.payment.upsert({
      where: { providerOrderId: order.orderNumber },
      update: { snapToken: snap.token, status: "PENDING" },
      create: {
        orderId: order.id,
        provider: "midtrans",
        providerOrderId: order.orderNumber,
        snapToken: snap.token,
        status: "PENDING",
        grossAmount: order.total,
      },
    });

    return NextResponse.json({ ok: true, mode: "snap", token: snap.token, redirectUrl: snap.redirectUrl });
  } catch (error) {
    return errorResponse(error);
  }
}
