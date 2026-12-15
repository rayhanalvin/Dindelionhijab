import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { errorResponse, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/current-user";
import { loadStoreSetting } from "@/lib/data";
import { createJneShipment, hasJneAggregator, trackJneShipment } from "@/lib/jne";
import { notifyAdmins } from "@/lib/notify";
import { transitionOrderStatus } from "@/lib/order-status";

const bookSchema = z.object({
  orderNumber: z.string().min(1),
  pickupType: z.enum(["PICKUP", "DROP_OFF"]).default("DROP_OFF"),
  service: z.string().trim().min(2).default("REG"),
});

const updateSchema = z.object({
  orderNumber: z.string().min(1),
  action: z.enum(["SET_MANUAL_RESI", "SYNC_STATUS", "SET_FULFILLMENT"]),
  resi: z.string().trim().max(64).optional(),
  pickupType: z.enum(["PICKUP", "DROP_OFF"]).optional(),
});

async function loadOrderForShipping(orderNumber: string) {
  return prisma.order.findUnique({
    where: { orderNumber },
    include: {
      items: true,
      shipment: true,
      user: { select: { whatsapp: true, email: true } },
    },
  });
}

/** Total berat kirim dari berat produk tiap varian (Bab 6 bagian S). */
async function totalWeightGram(items: { variantId: string; qty: number }[]): Promise<number> {
  if (items.length === 0) return 0;
  const variants = await prisma.variant.findMany({
    where: { id: { in: items.map((item) => item.variantId) } },
    include: { product: { select: { weightGram: true } } },
  });
  const weightById = new Map(variants.map((v) => [v.id, v.product.weightGram]));
  return items.reduce((sum, item) => sum + item.qty * (weightById.get(item.variantId) ?? 0), 0);
}

/**
 * Buat pengiriman JNE resmi. Bila kredensial agregator tersedia, nomor resi
 * diperoleh otomatis tanpa input ulang. Bila belum, admin diarahkan memakai
 * input resi manual — tidak ada resi fiktif yang dibuat (Bab 6 S, Bab 9).
 */
export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const data = bookSchema.parse(await request.json());
    const order = await loadOrderForShipping(data.orderNumber);
    if (!order) return NextResponse.json({ ok: false, message: "Pesanan tidak ditemukan." }, { status: 404 });
    if (order.fulfillment === "PICKUP") {
      return NextResponse.json({ ok: false, message: "Pesanan ini Ambil di Toko, tidak butuh pengiriman." }, { status: 400 });
    }
    if (order.shipment?.resi) {
      return NextResponse.json({ ok: false, message: `Pesanan ini sudah punya resi ${order.shipment.resi}.` }, { status: 409 });
    }

    const weightGram = await totalWeightGram(order.items);
    const store = await loadStoreSetting();

    if (!hasJneAggregator()) {
      // Simpan rencana pengiriman tanpa resi agar admin dapat mengisi resi resmi.
      await prisma.shipment.upsert({
        where: { orderId: order.id },
        update: {
          courier: order.courier ?? "JNE",
          service: data.service,
          pickupType: data.pickupType,
          weightGram,
          shippingCost: order.shippingFee,
          provider: "MANUAL",
          bookable: true,
        },
        create: {
          orderId: order.id,
          courier: order.courier ?? "JNE",
          service: data.service,
          pickupType: data.pickupType,
          weightGram,
          shippingCost: order.shippingFee,
          provider: "MANUAL",
          bookable: true,
          trackingStatus: "Menunggu input resi manual",
        },
      });
      return NextResponse.json({
        ok: false,
        needsManualResi: true,
        message:
          "Kredensial agregator JNE belum diisi. Pengiriman disiapkan; isi nomor resi resmi lewat tombol Resi Manual.",
      }, { status: 503 });
    }

    const booking = await createJneShipment({
      orderId: order.orderNumber,
      courier: order.courier ?? "JNE",
      service: data.service,
      weightGram,
      pickupType: data.pickupType,
      senderName: process.env.JNE_SENDER_NAME ?? store?.name ?? "Dindelion Hijab",
      senderPhone: process.env.JNE_SENDER_PHONE ?? store?.whatsapp ?? "",
      senderAddress: store?.address ?? process.env.JNE_ORIGIN_ADDRESS ?? "",
      senderCity: process.env.JNE_ORIGIN_CITY ?? "",
      senderPostalCode: process.env.JNE_ORIGIN_POSTAL_CODE ?? "",
      recipientName: order.recipientName,
      recipientPhone: order.whatsapp,
      recipientAddress: order.fullAddress,
      recipientCity: order.city,
      recipientPostalCode: order.postalCode,
      items: order.items.map((item) => ({ name: item.productName, qty: item.qty, price: item.unitPrice })),
    });

    if (!booking.ok || !booking.resi) {
      await notifyAdmins({
        type: "SHIPPING",
        title: `Pemesanan pengiriman ${order.orderNumber} gagal`,
        body: booking.message ?? "Agregator JNE menolak permintaan.",
      });
      return NextResponse.json({ ok: false, message: booking.message ?? "Gagal membuat pengiriman JNE." }, { status: 502 });
    }

    await prisma.shipment.upsert({
      where: { orderId: order.id },
      update: {
        courier: order.courier ?? "JNE",
        service: data.service,
        resi: booking.resi,
        trackingStatus: booking.status ?? "Pemesanan diterima",
        provider: "JNE_AGGREGATOR",
        bookingId: booking.bookingId,
        trackingId: booking.trackingId,
        labelUrl: booking.labelUrl,
        pickupType: data.pickupType,
        weightGram,
        shippingCost: order.shippingFee,
        bookable: true,
        bookedAt: new Date(),
        lastSyncAt: new Date(),
      },
      create: {
        orderId: order.id,
        courier: order.courier ?? "JNE",
        service: data.service,
        resi: booking.resi,
        trackingStatus: booking.status ?? "Pemesanan diterima",
        provider: "JNE_AGGREGATOR",
        bookingId: booking.bookingId,
        trackingId: booking.trackingId,
        labelUrl: booking.labelUrl,
        pickupType: data.pickupType,
        weightGram,
        shippingCost: order.shippingFee,
        bookable: true,
        bookedAt: new Date(),
        lastSyncAt: new Date(),
      },
    });

    await prisma.orderEvent.create({
      data: {
        orderId: order.id,
        status: order.status,
        label: "Pengiriman Dibuat",
        note: `Pengiriman JNE ${data.service} (${data.pickupType === "PICKUP" ? "pickup" : "drop-off"}) dibuat. Resi ${booking.resi}.`,
        courier: order.courier ?? "JNE",
        resi: booking.resi,
        actorId: admin.id,
      },
    });
    await prisma.auditLog.create({
      data: {
        actorId: admin.id,
        action: "SHIPMENT_BOOK",
        entity: "Shipment",
        entityId: order.orderNumber,
        after: { resi: booking.resi, service: data.service, pickupType: data.pickupType },
      },
    });

    return ok({ resi: booking.resi, labelUrl: booking.labelUrl ?? null, status: booking.status });
  } catch (error) {
    return errorResponse(error);
  }
}

/** Resi manual, sinkron status perjalanan, dan pilihan pickup/drop-off (Bab 6 S). */
export async function PATCH(request: Request) {
  try {
    const admin = await requireAdmin();
    const data = updateSchema.parse(await request.json());
    const order = await loadOrderForShipping(data.orderNumber);
    if (!order) return NextResponse.json({ ok: false, message: "Pesanan tidak ditemukan." }, { status: 404 });

    if (data.action === "SET_MANUAL_RESI") {
      if (!data.resi) return NextResponse.json({ ok: false, message: "Nomor resi wajib diisi." }, { status: 400 });
      const weightGram = await totalWeightGram(order.items);
      await prisma.shipment.upsert({
        where: { orderId: order.id },
        update: { resi: data.resi, trackingStatus: "Resi dicatat admin", provider: order.shipment?.provider ?? "MANUAL" },
        create: {
          orderId: order.id,
          courier: order.courier ?? "JNE",
          service: order.courierService ?? "REG",
          resi: data.resi,
          trackingStatus: "Resi dicatat admin",
          provider: "MANUAL",
          pickupType: "DROP_OFF",
          weightGram,
          shippingCost: order.shippingFee,
          bookable: true,
          bookedAt: new Date(),
        },
      });
      await prisma.auditLog.create({
        data: { actorId: admin.id, action: "SHIPMENT_MANUAL_RESI", entity: "Shipment", entityId: order.orderNumber, after: { resi: data.resi } },
      });
      return ok({ resi: data.resi });
    }

    if (data.action === "SET_FULFILLMENT") {
      if (!order.shipment) {
        return NextResponse.json({ ok: false, message: "Pengiriman belum dibuat." }, { status: 400 });
      }
      await prisma.shipment.update({
        where: { orderId: order.id },
        data: { pickupType: data.pickupType ?? order.shipment.pickupType },
      });
      return ok({ pickupType: data.pickupType ?? order.shipment.pickupType });
    }

    // SYNC_STATUS
    if (!order.shipment?.resi) {
      return NextResponse.json({ ok: false, message: "Belum ada resi untuk disinkronkan." }, { status: 400 });
    }
    const tracked = await trackJneShipment(order.shipment.resi);
    if (!tracked.ok) {
      return NextResponse.json({ ok: false, message: tracked.message ?? "Gagal menyinkronkan status." }, { status: 502 });
    }
    await prisma.shipment.update({
      where: { orderId: order.id },
      data: {
        trackingStatus: tracked.status ?? order.shipment.trackingStatus,
        lastTracking: (tracked.history ?? []) as unknown as object,
        lastSyncAt: new Date(),
      },
    });
    await prisma.orderEvent.create({
      data: {
        orderId: order.id,
        status: order.status,
        label: "Status Pengiriman Diperbarui",
        note: tracked.status ?? "Status diperbarui dari ekspedisi.",
        courier: order.courier ?? "JNE",
        resi: order.shipment.resi,
        actorId: admin.id,
      },
    });

    // Bila ekspedisi menyatakan paket sudah diterima, status barang diterima
    // disinkronkan otomatis ke akun pelanggan dan admin (Bab 6 bagian S).
    const deliveredKeyword = /delivered|diterima|terkirim|sukses antar|tiba/i;
    const delivered =
      order.status === "SHIPPED" &&
      ((tracked.status ? deliveredKeyword.test(tracked.status) : false) ||
        (tracked.history ?? []).some((entry) => deliveredKeyword.test(entry.description)));
    if (delivered) {
      const result = await transitionOrderStatus(order.id, "DELIVERED", {
        note: "Status barang diterima disinkronkan dari ekspedisi JNE.",
        actorId: admin.id,
      });
      if (!result.ok) {
        return NextResponse.json({ ok: false, message: result.message ?? "Gagal memperbarui status diterima." }, { status: 400 });
      }
    }

    return ok({ status: tracked.status ?? null, history: tracked.history ?? [], delivered });
  } catch (error) {
    return errorResponse(error);
  }
}
