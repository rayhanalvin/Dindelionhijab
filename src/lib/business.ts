import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export function stockAvailable(stokSiap: number, reserved: number): number {
  return Math.max(0, stokSiap - reserved);
}

export function effectivePrice(price: number, promoPrice: number | null | undefined): number {
  return promoPrice && promoPrice > 0 && promoPrice < price ? promoPrice : price;
}

/** Validasi voucher: aktif, periode, minimal belanja, kuota, dan sekali per akun (Bab 6 bagian O). */
export async function validateVoucher(
  code: string,
  userId: string | null,
  subtotal: number,
) {
  if (!code) return { ok: false as const, reason: "Kode voucher kosong." };
  const voucher = await prisma.voucher.findUnique({ where: { code: code.toUpperCase() } });
  if (!voucher || !voucher.isActive) return { ok: false as const, reason: "Voucher tidak ditemukan atau tidak aktif." };

  const now = new Date();
  if (now < voucher.startAt || now > voucher.endAt) {
    return { ok: false as const, reason: "Voucher di luar masa berlaku." };
  }
  if (subtotal < voucher.minSpend) {
    return { ok: false as const, reason: `Minimal belanja belum terpenuhi.` };
  }
  if (voucher.quota !== null && voucher.usedCount >= voucher.quota) {
    return { ok: false as const, reason: "Kuota voucher sudah habis." };
  }
  if (voucher.scope === "AKUN_TERTENTU") {
    if (!userId) return { ok: false as const, reason: "Voucher ini hanya untuk akun tertentu." };
    const assigned = await prisma.voucherAssignment.findUnique({
      where: { voucherId_userId: { voucherId: voucher.id, userId } },
    });
    if (!assigned) return { ok: false as const, reason: "Voucher ini tidak berlaku untuk akunmu." };
    if (assigned.usedAt) return { ok: false as const, reason: "Voucher ini sudah kamu pakai." };
  }
  return { ok: true as const, voucher };
}

export function computeDiscount(
  type: "PERSEN" | "NOMINAL",
  value: number,
  subtotal: number,
): number {
  const raw = type === "NOMINAL" ? value : Math.round((subtotal * value) / 100);
  return Math.min(raw, subtotal);
}

export interface ResolvedLine {
  variantId: string;
  productName: string;
  colorName: string;
  sku: string;
  unitPrice: number;
  qty: number;
  hppSnapshot: number;
}

/**
 * Harga, stok, dan HPP diambil ulang dari database. Klien tidak dapat
 * menentukan harga (Bab 8). Dipakai saat checkout.
 */
export async function resolveLines(
  client: Prisma.TransactionClient | typeof prisma,
  items: { variantId: string; qty: number }[],
): Promise<{ ok: true; lines: ResolvedLine[] } | { ok: false; message: string }> {
  const lines: ResolvedLine[] = [];
  for (const item of items) {
    if (item.qty < 1) return { ok: false, message: "Jumlah produk tidak valid." };
    const variant = await client.variant.findUnique({
      where: { id: item.variantId },
      include: {
        product: true,
        hpp: { orderBy: { recordedAt: "desc" }, take: 1 },
      },
    });
    if (!variant) return { ok: false, message: "Produk tidak ditemukan." };
    if (variant.product.status !== "PUBLISHED") {
      return { ok: false, message: `${variant.product.name} tidak tersedia.` };
    }
    const available = stockAvailable(variant.stokSiap, variant.reserved);
    if (available < item.qty) {
      return {
        ok: false,
        message: `Stok warna ${variant.colorName} untuk ${variant.product.name} tidak cukup. Tersisa ${available} unit.`,
      };
    }
    lines.push({
      variantId: variant.id,
      productName: variant.product.name,
      colorName: variant.colorName,
      sku: variant.sku,
      unitPrice: effectivePrice(variant.price, variant.promoPrice),
      qty: item.qty,
      hppSnapshot: variant.hpp[0]?.hppUnit ?? Math.round(variant.price * 0.5),
    });
  }
  return { ok: true, lines };
}
