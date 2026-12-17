import { prisma } from "@/lib/prisma";
import { generateOrderNumber } from "@/lib/generate";
import {
  computeDiscount,
  effectivePrice,
  resolveLines,
  stockAvailable,
  validateVoucher,
  type ResolvedLine,
} from "@/lib/business";
import { loadShippingSetting } from "@/lib/data";
import { buildShippingOptions, shippingCostOf } from "@/lib/shipping";
import type { CheckoutInput } from "@/lib/validation";

export interface CheckoutResult {
  orderId: string;
  orderNumber: string;
  total: number;
}

/** Berat kirim total dari berat produk tiap varian dikali jumlah beli. */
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
 * Ongkir ditentukan server berdasarkan alamat tujuan, berat produk, dan
 * layanan ekspedisi yang diaktifkan admin. Nilai ongkir dari klien TIDAK
 * dipakai agar tidak dapat dipalsukan (Bab 6 bagian O, Bab 8).
 */
async function resolveShippingFee(
  input: CheckoutInput,
  items: { variantId: string; qty: number }[],
): Promise<{ ok: true; fee: number } | { ok: false; message: string }> {
  if (input.fulfillment === "PICKUP") return { ok: true, fee: 0 };
  const weightGram = await totalWeightGram(items);
  const enabled = (await loadShippingSetting()) ?? { jne: true, sic: true, jnt: false };
  const { options } = await buildShippingOptions({
    weightGram: weightGram || 500,
    city: input.city,
    postalCode: input.postalCode,
    enabled,
  });
  const fee = shippingCostOf(options, input.courier, input.courierService);
  if (fee === null) {
    return { ok: false, message: "Ongkir untuk ekspedisi ini tidak tersedia. Pilih ekspedisi lain." };
  }
  return { ok: true, fee };
}

/**
 * Buat pesanan dalam satu transaksi database: validasi stok dan harga,
 * reservasi stok, validasi voucher, nomor pesanan unik, serta Order dan
 * OrderItem dengan HPP snapshot (Bab 6 bagian O, Bab 8).
 */
export async function createOrder(
  userId: string,
  input: CheckoutInput,
  items: { variantId: string; qty: number }[],
): Promise<{ ok: true; result: CheckoutResult } | { ok: false; message: string }> {
  if (items.length === 0) return { ok: false, message: "Tidak ada produk yang dipilih." };

  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      return await prisma.$transaction(
        async (tx) => {
          const resolved = await resolveLines(tx, items);
          if (!resolved.ok) return { ok: false, message: resolved.message };
          const lines: ResolvedLine[] = resolved.lines;

        const subtotal = lines.reduce((sum, l) => sum + l.unitPrice * l.qty, 0);

        let discount = 0;
        let appliedCode: string | null = null;
        if (input.voucherCode) {
          const check = await validateVoucher(input.voucherCode, userId, subtotal);
          if (!check.ok) return { ok: false, message: check.reason };
          discount = computeDiscount(check.voucher.type, check.voucher.value, subtotal);
          appliedCode = check.voucher.code;
          await tx.voucher.update({
            where: { id: check.voucher.id },
            data: { usedCount: { increment: 1 } },
          });
          if (check.voucher.scope === "AKUN_TERTENTU") {
            await tx.voucherAssignment.update({
              where: { voucherId_userId: { voucherId: check.voucher.id, userId } },
              data: { usedAt: new Date() },
            });
          }
        }

        const isPickup = input.fulfillment === "PICKUP";
        const shippingCheck = await resolveShippingFee(input, items);
        if (!shippingCheck.ok) return { ok: false, message: shippingCheck.message };
        const shippingFee = shippingCheck.fee;
        const total = Math.max(0, subtotal - discount + shippingFee);
        const orderNumber = generateOrderNumber();
        const weightGram = isPickup ? 0 : await totalWeightGram(items);

        const order = await tx.order.create({
          data: {
            orderNumber,
            userId,
            channel: "WEBSITE",
            status: "PENDING_PAYMENT",
            fulfillment: input.fulfillment,
            subtotal,
            discount,
            shippingFee,
            total,
            recipientName: input.recipientName,
            whatsapp: input.whatsapp,
            province: input.province,
            city: input.city,
            postalCode: input.postalCode,
            fullAddress: input.fullAddress,
            courier: isPickup ? null : input.courier,
            courierService: isPickup ? null : input.courierService,
            note: input.note || null,
            voucherCode: appliedCode,
            paymentDueAt: isPickup ? null : new Date(Date.now() + 24 * 60 * 60 * 1000),
            items: {
              create: lines.map((l) => ({
                variantId: l.variantId,
                productName: l.productName,
                colorName: l.colorName,
                sku: l.sku,
                unitPrice: l.unitPrice,
                qty: l.qty,
                hppSnapshot: l.hppSnapshot,
                lineTotal: l.unitPrice * l.qty,
              })),
            },
            payments: isPickup
              ? {
                  create: {
                    provider: "store",
                    providerOrderId: `PAYSTORE-${orderNumber}`,
                    method: "PAY_AT_STORE",
                    methodLabel: "Bayar Saat Ambil di Toko",
                    status: "AWAITING_VERIFICATION",
                    grossAmount: total,
                  },
                }
              : undefined,
            shipment: isPickup
              ? undefined
              : {
                  create: {
                    courier: input.courier,
                    service: input.courierService,
                    weightGram,
                    shippingCost: shippingFee,
                  },
                },
          },
        });

        // Reservasi stok: tambah reserved dan catat StockMovement (Bab 6 bagian O, W).
        for (const l of lines) {
          await tx.variant.update({
            where: { id: l.variantId },
            data: { reserved: { increment: l.qty } },
          });
          await tx.stockMovement.create({
            data: {
              variantId: l.variantId,
              type: "RESERVASI",
              qty: -l.qty,
              refType: "ORDER",
              refId: orderNumber,
              note: "Reservasi saat checkout",
            },
          });
        }

        // Kosongkan tas untuk item yang dipesan.
        await tx.bagItem.deleteMany({
          where: { userId, variantId: { in: lines.map((l) => l.variantId) } },
        });

        await tx.notification.create({
          data: {
            userId,
            type: "ORDER",
            title: `Pesanan baru ${orderNumber}`,
            body: "Pesanan menunggu pembayaran sebelum 24 jam.",
          },
        });

        // Tahap pertama timeline: pesanan dibuat (Bab 6 bagian Q).
        await tx.orderEvent.create({
          data: {
            orderId: order.id,
            status: "PENDING_PAYMENT",
            label: "Pesanan Dibuat",
            note: "Pesanan menunggu pembayaran sebelum 24 jam.",
          },
        });

        return { ok: true, result: { orderId: order.id, orderNumber, total } };
        },
        { timeout: 30000, maxWait: 15000 },
      );
    } catch (error) {
      if (error instanceof Error && error.message.includes("Unique constraint")) {
        continue;
      }
      throw error;
    }
  }
  return { ok: false, message: "Gagal membuat nomor pesanan unik. Coba lagi." };
}

/** Hitung ongkir sederhana berdasarkan ekspedisi. RajaOngkir dipakai pada Task 2.7. */
export function computeShipping(
  courier: string,
  service: string,
  weightGram: number,
  postalCode?: string,
  destinationCity?: string,
): number {
  const table: Record<string, number> = {
    "JNE|REG": 18000,
    "SiCepat|REG": 15000,
    "J&T Express|EZ": 17000,
  };
  const base = table[`${courier}|${service}`] ?? 20000;
  const extraKg = Math.max(0, Math.ceil(weightGram / 1000) - 1);
  const destination = `${destinationCity ?? ""} ${postalCode ?? ""}`.toUpperCase();
  const longDistance = /LUAR|PAPUA|NTT|NTB|SULAWESI|KALIMANTAN|SUMATERA/.test(destination);
  const mediumDistance = /JAWA BARAT|JAWA TIMUR|JAWA TENGAH|BANTEN|YOGYAKARTA/.test(destination);
  const zoneSurcharge = longDistance ? 18000 : mediumDistance ? 6000 : 0;
  return base + extraKg * 8000 + zoneSurcharge;
}

export { effectivePrice, stockAvailable };
