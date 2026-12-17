import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/api";
import { requireUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { createVirtualAccount, hasMidtransKey } from "@/lib/midtrans";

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

    if (!paymentMethodId) {
      return NextResponse.json({ ok: false, message: "Pilih bank untuk Virtual Account." }, { status: 400 });
    }
    const method = await prisma.paymentMethod.findUnique({
      where: { id: paymentMethodId, isActive: true },
    });
    if (!method || method.type !== "VIRTUAL_ACCOUNT") {
      return NextResponse.json({ ok: false, message: "Metode Virtual Account tidak tersedia." }, { status: 400 });
    }

    const bankMap: Record<string, "bca" | "bni" | "bri" | "mandiri" | "permata"> = {
      BCA: "bca", BNI: "bni", BRI: "bri", MANDIRI: "mandiri", PERMATA: "permata",
    };
    const normalizedProvider = method.provider.trim().toUpperCase();
    const bank = bankMap[normalizedProvider];
    if (!bank) {
      return NextResponse.json({ ok: false, message: `Bank ${method.provider} belum didukung. Gunakan BCA, BNI, BRI, Mandiri, atau Permata.` }, { status: 400 });
    }
    if (!hasMidtransKey()) {
      // Pesan ramah untuk pelanggan: jangan bocorkan nama variabel lingkungan
      // atau detail konfigurasi server (Bab 8, Bab 9).
      return NextResponse.json(
        { ok: false, message: "Pembayaran Virtual Account sedang disiapkan. Silakan hubungi Customer Care kami." },
        { status: 503 },
      );
    }

    const existing = await prisma.payment.findUnique({ where: { providerOrderId: order.orderNumber } });
    if (existing?.status === "SETTLEMENT") {
      return NextResponse.json({ ok: false, message: "Pesanan ini sudah lunas." }, { status: 409 });
    }
    if (existing?.accountNumber && existing.status === "PENDING" && existing.expiredAt && existing.expiredAt > new Date()) {
      return NextResponse.json({
        ok: true,
        mode: "va",
        accountNumber: existing.accountNumber,
        accountName: existing.accountName ?? normalizedProvider,
        bank: existing.methodLabel ?? normalizedProvider,
        expiredAt: existing.expiredAt.toISOString(),
        total: order.total,
      });
    }

    if (existing?.status === "PENDING" && !existing.accountNumber) {
      return NextResponse.json(
        { ok: false, message: "Nomor pembayaran sedang dibuat. Coba lagi beberapa saat." },
        { status: 409 },
      );
    }

    await prisma.payment.upsert({
      where: { providerOrderId: order.orderNumber },
      update: { status: "PENDING", grossAmount: order.total },
      create: {
        orderId: order.id,
        provider: "midtrans",
        providerOrderId: order.orderNumber,
        method: `VIRTUAL_ACCOUNT_${bank}`,
        methodLabel: normalizedProvider,
        status: "PENDING",
        grossAmount: order.total,
      },
    });

    const charge = await createVirtualAccount({
      orderId: order.orderNumber,
      grossAmount: order.total,
      customerName: order.recipientName,
      customerEmail: user.email,
      bank,
      items: order.items.map((i) => ({
        id: i.sku,
        name: i.productName,
        price: i.unitPrice,
        quantity: i.qty,
      })),
    });
    if (!charge.ok || !charge.accountNumber) {
      await prisma.payment.update({
        where: { providerOrderId: order.orderNumber },
        data: { status: "FAILED" },
      }).catch(() => undefined);
      return NextResponse.json(
        { ok: false, message: "Nomor pembayaran belum dapat dibuat. Silakan coba lagi atau hubungi Customer Care." },
        { status: 502 },
      );
    }

    const payment = await prisma.payment.upsert({
      where: { providerOrderId: order.orderNumber },
      update: {
        provider: "midtrans",
        transactionId: charge.transactionId,
        method: `VIRTUAL_ACCOUNT_${bank}`,
        methodLabel: normalizedProvider,
        accountNumber: charge.accountNumber,
        accountName: charge.accountName ?? normalizedProvider,
        status: "PENDING",
        grossAmount: order.total,
        expiredAt: charge.expiredAt,
        rawNotification: charge.raw as object,
      },
      create: {
        orderId: order.id,
        provider: "midtrans",
        providerOrderId: order.orderNumber,
        transactionId: charge.transactionId,
        method: `VIRTUAL_ACCOUNT_${bank}`,
        methodLabel: normalizedProvider,
        accountNumber: charge.accountNumber,
        accountName: charge.accountName ?? normalizedProvider,
        status: "PENDING",
        grossAmount: order.total,
        expiredAt: charge.expiredAt,
        rawNotification: charge.raw as object,
      },
    });

    return NextResponse.json({
      ok: true,
      mode: "va",
      paymentId: payment.id,
      accountNumber: charge.accountNumber,
      accountName: charge.accountName ?? normalizedProvider,
      bank: normalizedProvider,
      instructions: charge.instructions,
      expiredAt: charge.expiredAt?.toISOString(),
      total: order.total,
    });
  } catch (error) {
    return errorResponse(error);
  }
}
