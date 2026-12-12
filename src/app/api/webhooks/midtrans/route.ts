import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyMidtransSignature } from "@/lib/midtrans";
import { transitionOrderStatus } from "@/lib/order-status";
import { notifyAdmins } from "@/lib/notify";

interface MidtransNotification {
  order_id: string;
  status_code: string;
  gross_amount: string;
  signature_key: string;
  transaction_id?: string;
  transaction_status?: string;
  payment_type?: string;
  fraud_status?: string;
}

/**
 * Webhook Midtrans. Verifikasi signature, pencocokan nominal, dan idempotensi
 * lewat tabel WebhookEvent (Bab 6 bagian P, Bab 8).
 */
export async function POST(request: Request) {
  let body: MidtransNotification;
  try {
    body = (await request.json()) as MidtransNotification;
  } catch {
    return NextResponse.json({ ok: false, message: "Body tidak valid." }, { status: 400 });
  }

  const { order_id, status_code, gross_amount, signature_key } = body;
  if (!order_id || !status_code || !gross_amount || !signature_key) {
    return NextResponse.json({ ok: false, message: "Data notifikasi tidak lengkap." }, { status: 400 });
  }

  const signatureOk = verifyMidtransSignature({ orderId: order_id, statusCode: status_code, grossAmount: gross_amount, signatureKey: signature_key });
  const eventKey = `${order_id}:${status_code}:${body.transaction_id ?? body.transaction_status ?? "na"}`;

  // Idempotensi: simpan kejadian, notifikasi ulang diabaikan.
  const existing = await prisma.webhookEvent.findUnique({ where: { eventKey } });
  if (existing) {
    return NextResponse.json({ ok: true, message: "Notifikasi sudah diproses." });
  }
  await prisma.webhookEvent.create({
    data: { provider: "midtrans", eventKey, signatureOk, processed: false },
  });

  if (!signatureOk) {
    await notifyAdmins({
      type: "WEBHOOK_FAIL",
      title: `Notifikasi pembayaran ${order_id} ditolak`,
      body: "Tanda tangan tidak cocok. Kejadian dicatat.",
    });
    return NextResponse.json({ ok: false, message: "Signature tidak cocok." }, { status: 401 });
  }

  const order = await prisma.order.findUnique({
    where: { orderNumber: order_id },
    include: { items: true },
  });
  if (!order) {
    return NextResponse.json({ ok: false, message: "Pesanan tidak ditemukan." }, { status: 404 });
  }

  // Nominal notifikasi harus sama dengan total pesanan tersimpan.
  if (Number(gross_amount) !== order.total) {
    await notifyAdmins({
      type: "WEBHOOK_FAIL",
      title: `Nominal pesanan ${order_id} tidak cocok`,
      body: `Notifikasi ${gross_amount}, tersimpan ${order.total}. Status tidak diubah.`,
    });
    await prisma.webhookEvent.update({ where: { eventKey }, data: { processed: false } });
    return NextResponse.json({ ok: false, message: "Nominal tidak cocok." }, { status: 409 });
  }

  const settlement =
    body.transaction_status === "settlement" ||
    (body.transaction_status === "capture" && body.fraud_status === "accept");

  if (settlement && order.status === "PENDING_PAYMENT") {
    await prisma.payment.upsert({
      where: { providerOrderId: order_id },
      update: {
        transactionId: body.transaction_id,
        method: body.payment_type,
        status: "SETTLEMENT",
        rawNotification: body as unknown as object,
      },
      create: {
        orderId: order.id,
        provider: "midtrans",
        providerOrderId: order_id,
        transactionId: body.transaction_id,
        method: body.payment_type,
        status: "SETTLEMENT",
        grossAmount: order.total,
        rawNotification: body as unknown as object,
      },
    });
    await transitionOrderStatus(order.id, "PAID");
  } else if (body.transaction_status === "expire") {
    await prisma.payment.upsert({
      where: { providerOrderId: order_id },
      update: { status: "EXPIRED", rawNotification: body as unknown as object },
      create: {
        orderId: order.id,
        provider: "midtrans",
        providerOrderId: order_id,
        status: "EXPIRED",
        grossAmount: order.total,
        rawNotification: body as unknown as object,
      },
    });
    if (order.status === "PENDING_PAYMENT") {
      await transitionOrderStatus(order.id, "CANCELLED");
    }
  } else if (body.transaction_status === "deny" || body.transaction_status === "cancel") {
    await prisma.payment.upsert({
      where: { providerOrderId: order_id },
      update: { status: "FAILED", rawNotification: body as unknown as object },
      create: {
        orderId: order.id,
        provider: "midtrans",
        providerOrderId: order_id,
        status: "FAILED",
        grossAmount: order.total,
        rawNotification: body as unknown as object,
      },
    });
  }

  await prisma.webhookEvent.update({ where: { eventKey }, data: { processed: true } });
  return NextResponse.json({ ok: true });
}
