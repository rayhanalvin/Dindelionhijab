import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/current-user";
import { z } from "zod";

const adjustSchema = z.object({
  variantId: z.string().min(1, "Pilih varian."),
  direction: z.enum(["MASUK", "KELUAR", "CACAT"]),
  qty: z.number().int().min(1, "Jumlah minimal 1."),
  note: z.string().trim().max(500).optional(),
});

/**
 * Penyesuaian stok manual: stok masuk, stok keluar, atau penandaan cacat
 * (Bab 6 bagian W). Setiap perubahan tercatat StockMovement dan menyesuaikan
 * kolom varian agar persediaan dan laporan tetap konsisten.
 */
export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const data = adjustSchema.parse(await request.json());

    const variant = await prisma.variant.findUnique({ where: { id: data.variantId } });
    if (!variant) {
      return NextResponse.json({ ok: false, message: "Varian tidak ditemukan." }, { status: 404 });
    }
    if (data.direction === "KELUAR" && data.qty > variant.stokSiap) {
      return NextResponse.json(
        { ok: false, message: `Stok keluar melebihi stok siap (${variant.stokSiap}).` },
        { status: 400 },
      );
    }

    await prisma.$transaction(async (tx) => {
      if (data.direction === "MASUK") {
        await tx.variant.update({ where: { id: data.variantId }, data: { stokSiap: { increment: data.qty } } });
      } else if (data.direction === "KELUAR") {
        await tx.variant.update({ where: { id: data.variantId }, data: { stokSiap: { decrement: data.qty } } });
      } else {
        await tx.variant.update({
          where: { id: data.variantId },
          data: { stokSiap: { decrement: data.qty }, cacat: { increment: data.qty } },
        });
      }
      await tx.stockMovement.create({
        data: {
          variantId: data.variantId,
          type: data.direction,
          qty: data.direction === "MASUK" ? data.qty : -data.qty,
          refType: "MANUAL",
          refId: `adj-${Date.now()}`,
          note: data.note ?? `Penyesuaian stok ${data.direction.toLowerCase()}`,
        },
      });
    });

    await prisma.auditLog.create({
      data: {
        actorId: admin.id,
        action: "STOCK_ADJUST",
        entity: "Variant",
        entityId: data.variantId,
        after: { direction: data.direction, qty: data.qty },
      },
    });
    return ok({});
  } catch (error) {
    return errorResponse(error);
  }
}
