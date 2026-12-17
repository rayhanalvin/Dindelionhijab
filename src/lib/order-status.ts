import { prisma } from "@/lib/prisma";
import { notifyAdmins } from "@/lib/notify";
import type { OrderStatus, Prisma } from "@prisma/client";

/** Label status untuk notifikasi pelanggan dan timeline (Bab 6 bagian Q). */
export const ORDER_STATUS_LABEL_PICKUP: Partial<Record<OrderStatus, string>> = {
  PENDING_PAYMENT: "Menunggu Pengambilan",
  PACKED: "Siap Diambil",
  SHIPPED: "Siap Diambil",
  DELIVERED: "Sudah Diambil",
};

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "Menunggu Pembayaran",
  PAID: "Pembayaran Terverifikasi",
  PROCESSING: "Pesanan Diproses",
  PACKED: "Pesanan Dikemas",
  SHIPPED: "Dalam Pengiriman",
  DELIVERED: "Pesanan Diterima",
  COMPLETED: "Pesanan Selesai",
  CANCELLED: "Dibatalkan",
  RETURN: "Retur",
  REFUNDED: "Refund",
};

/** Urutan status tetap sesuai Bab 6 bagian Q. */
export const ORDER_STATUS_FLOW: OrderStatus[] = [
  "PENDING_PAYMENT",
  "PAID",
  "PROCESSING",
  "PACKED",
  "SHIPPED",
  "DELIVERED",
  "COMPLETED",
];

const FINAL_STATUSES: OrderStatus[] = ["CANCELLED", "REFUNDED"];

/**
 * Apakah pesanan sudah lunas. Dipakai invoice agar tanda LUNAS mengikuti
 * status aktual: pembayaran gateway/manual yang sudah SETTLEMENT, atau
 * penjualan manual yang statusnya sudah melewati Menunggu Pembayaran.
 */
export function orderIsPaid(input: {
  status: OrderStatus;
  paymentStatus?: string | null;
}): boolean {
  if (input.paymentStatus === "SETTLEMENT") return true;
  if (input.status === "PENDING_PAYMENT" || input.status === "CANCELLED") return false;
  if (input.status === "REFUNDED") return false;
  // Penjualan manual tanpa record Payment: status pesanan sudah menunjukkan lunas.
  return input.paymentStatus == null;
}

/**
 * Periksa apakah perpindahan status diizinkan. Admin tidak dapat melompati
 * status (Bab 6 bagian Q dan U).
 */
export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  if (FINAL_STATUSES.includes(from)) return false;
  if (to === "CANCELLED" || to === "REFUNDED") return true;
  if (to === "RETURN") return from === "DELIVERED" || from === "COMPLETED";
  const fromIndex = ORDER_STATUS_FLOW.indexOf(from);
  const toIndex = ORDER_STATUS_FLOW.indexOf(to);
  if (fromIndex === -1 || toIndex === -1) return false;
  return toIndex === fromIndex + 1;
}

interface TransitionResult {
  ok: boolean;
  message?: string;
  status?: OrderStatus;
}

/**
 * Transisi status pesanan di satu tempat. Menangani alokasi stok (reserved
 * menjadi terjual) saat PAID dan pelepasan reserved saat CANCELLED (Bab 6 Q, W).
 */
export async function transitionOrderStatus(
  orderId: string,
  to: OrderStatus,
  options: { resi?: string; note?: string; actorId?: string } = {},
): Promise<TransitionResult> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });
  if (!order) return { ok: false, message: "Pesanan tidak ditemukan." };
  if (!canTransition(order.status, to)) {
    return {
      ok: false,
      message: `Perpindahan status dari ${order.status} ke ${to} tidak diizinkan.`,
    };
  }

  await prisma.$transaction(async (tx) => {
    const now = new Date();
    const timestamps: Prisma.OrderUpdateInput = { status: to };
    if (to === "PAID") timestamps.paidAt = now;
    if (to === "SHIPPED") {
      timestamps.shippedAt = now;
      if (options.resi) {
        await tx.shipment.upsert({
          where: { orderId },
          update: { resi: options.resi, trackingStatus: "Dikirim" },
          create: {
            orderId,
            courier: order.courier ?? "JNE",
            service: order.courierService ?? "REG",
            resi: options.resi,
            trackingStatus: "Dikirim",
          },
        });
      }
    }
    if (to === "DELIVERED") timestamps.deliveredAt = now;
    if (to === "COMPLETED") timestamps.completedAt = now;

    if (to === "PAID") {
      // Alokasi stok: reserved berkurang, terjual bertambah.
      for (const item of order.items) {
        await tx.variant.update({
          where: { id: item.variantId },
          data: {
            reserved: { decrement: item.qty },
            terjual: { increment: item.qty },
          },
        });
        await tx.stockMovement.upsert({
          where: {
            type_refType_refId_variantId: {
              type: "ALOKASI_TERJUAL",
              refType: "ORDER",
              refId: order.orderNumber,
              variantId: item.variantId,
            },
          },
          update: {},
          create: {
            variantId: item.variantId,
            type: "ALOKASI_TERJUAL",
            qty: -item.qty,
            refType: "ORDER",
            refId: order.orderNumber,
            note: "Alokasi setelah pembayaran Paid",
          },
        });
      }
    }

    if (to === "CANCELLED" || to === "REFUNDED") {
      // Lepas reservasi yang masih tertahan, bila ada.
      const wasPaid = order.status === "PAID" || order.paidAt !== null;
      for (const item of order.items) {
        if (!wasPaid) {
          await tx.variant.update({
            where: { id: item.variantId },
            data: { reserved: { decrement: item.qty } },
          });
          await tx.stockMovement.upsert({
            where: {
              type_refType_refId_variantId: {
                type: "LEPAS_RESERVASI",
                refType: "ORDER",
                refId: order.orderNumber,
                variantId: item.variantId,
              },
            },
            update: {},
            create: {
              variantId: item.variantId,
              type: "LEPAS_RESERVASI",
              qty: item.qty,
              refType: "ORDER",
              refId: order.orderNumber,
              note: "Pelepasan reservasi",
            },
          });
        }
      }
    }

    await tx.order.update({ where: { id: orderId }, data: timestamps });

    // Catat tahapan ke riwayat pesanan agar timeline pelanggan punya
    // tanggal, waktu, keterangan, ekspedisi, dan nomor resi (Bab 6 Q).
    await tx.orderEvent.create({
      data: {
        orderId,
        status: to,
        label: ORDER_STATUS_LABEL[to],
        note: options.note ?? null,
        courier: to === "SHIPPED" ? order.courier : null,
        resi: to === "SHIPPED" ? (options.resi ?? null) : null,
        actorId: options.actorId ?? null,
      },
    });
  });

  // Notifikasi ke pelanggan saat status pesanan berubah (Bab 6 bagian T).
  if (order.userId) {
    const label = ORDER_STATUS_LABEL[to];
    const body =
      to === "SHIPPED" && options.resi
        ? `Pesanan ${order.orderNumber} sudah dikirim. Nomor resi ${options.resi}.`
        : to === "PAID"
          ? `Pembayaran pesanan ${order.orderNumber} sudah kami terima.`
          : to === "CANCELLED"
            ? `Pesanan ${order.orderNumber} dibatalkan.`
            : to === "REFUNDED"
              ? `Refund pesanan ${order.orderNumber} sudah diproses.`
              : `Pesanan ${order.orderNumber} berstatus ${label}.`;
    await prisma.notification.create({
      data: {
        userId: order.userId,
        type: to === "SHIPPED" || to === "DELIVERED" ? "SHIPPING" : to === "PAID" ? "PAYMENT" : "ORDER",
        title: `Pesanan ${order.orderNumber}: ${label}`,
        body,
      },
    });
  }

  // Notifikasi admin saat pembayaran lunas menunggu persetujuan pemrosesan.
  // Verifikasi pembayaran otomatis berbeda dari approval admin (Bab 6 Q).
  if (to === "PAID") {
    await notifyAdmins({
      type: "ORDER",
      title: `Pesanan ${order.orderNumber} sudah lunas`,
      body: `Pembayaran terverifikasi otomatis. Buka Orders untuk menerima dan memproses pesanan ${order.orderNumber}.`,
    });
  }

  return { ok: true, status: to };
}

/** Batalkan pesanan yang belum dibayar setelah 24 jam (Bab 6 bagian P). */
export async function expireUnpaidOrders(): Promise<number> {
  const expired = await prisma.order.findMany({
    where: { status: "PENDING_PAYMENT", paymentDueAt: { lt: new Date() } },
    select: { id: true },
    take: 100,
  });
  let count = 0;
  for (const order of expired) {
    const result = await transitionOrderStatus(order.id, "CANCELLED");
    if (result.ok) count += 1;
  }
  return count;
}
