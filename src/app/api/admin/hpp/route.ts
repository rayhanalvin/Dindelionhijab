import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { errorResponse, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/current-user";

const hppSchema = z.object({
  id: z.string().optional(),
  variantId: z.string().min(1, "Pilih produk atau SKU."),
  qty: z.number().int().min(1, "Jumlah unit minimal 1."),
  costMaterial: z.number().int().min(0),
  costLabel: z.number().int().min(0),
  costHangtag: z.number().int().min(0),
  costPackaging: z.number().int().min(0),
  costSewing: z.number().int().min(0),
  sewingMode: z.enum(["UNIT", "BATCH"]),
  costOther: z.number().int().min(0),
  marginPercent: z.number().int().min(0).max(95),
  note: z.string().trim().max(500).optional(),
  applyToVariant: z.boolean().optional(),
});

function calculate(data: z.infer<typeof hppSchema>) {
  const sewingTotal = data.sewingMode === "UNIT" ? data.costSewing * data.qty : data.costSewing;
  const totalCost = data.costMaterial + data.costLabel + data.costHangtag + data.costPackaging + sewingTotal + data.costOther;
  const hppUnit = Math.round(totalCost / data.qty);
  const sellingPrice = Math.round(hppUnit / (1 - data.marginPercent / 100));
  return { totalCost, hppUnit, sellingPrice, profitPerUnit: sellingPrice - hppUnit };
}

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const data = hppSchema.parse(await request.json());
    const variant = await prisma.variant.findUnique({ where: { id: data.variantId } });
    if (!variant) return NextResponse.json({ ok: false, message: "Produk atau SKU tidak ditemukan." }, { status: 404 });

    const result = calculate(data);
    const created = await prisma.$transaction(async (tx) => {
      const snapshot = await tx.hppSnapshot.create({
        data: {
          variantId: data.variantId,
          hppUnit: result.hppUnit,
          qty: data.qty,
          costMaterial: data.costMaterial,
          costLabel: data.costLabel,
          costHangtag: data.costHangtag,
          costPackaging: data.costPackaging,
          costSewing: data.costSewing,
          sewingMode: data.sewingMode,
          costOther: data.costOther,
          marginPercent: data.marginPercent,
          sellingPrice: result.sellingPrice,
          profitPerUnit: result.profitPerUnit,
          note: data.note ?? null,
        },
      });
      if (data.applyToVariant) {
        await tx.variant.update({
          where: { id: data.variantId },
          data: { price: result.sellingPrice },
        });
        await tx.product.update({
          where: { id: variant.productId },
          data: { basePrice: result.sellingPrice },
        });
      }
      return snapshot;
    });

    await prisma.auditLog.create({
      data: {
        actorId: admin.id,
        action: "HPP_CALCULATION_SAVE",
        entity: "HppSnapshot",
        entityId: created.id,
        after: { variantId: data.variantId, hppUnit: result.hppUnit, sellingPrice: result.sellingPrice, applyToVariant: data.applyToVariant ?? false },
      },
    });
    return ok({ id: created.id, ...result });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await requireAdmin();
    const data = hppSchema.parse(await request.json());
    if (!data.id) return NextResponse.json({ ok: false, message: "id perhitungan wajib ada." }, { status: 400 });

    const existing = await prisma.hppSnapshot.findUnique({ where: { id: data.id } });
    if (!existing) return NextResponse.json({ ok: false, message: "Riwayat perhitungan tidak ditemukan." }, { status: 404 });
    const variant = await prisma.variant.findUnique({ where: { id: data.variantId } });
    if (!variant) return NextResponse.json({ ok: false, message: "Produk atau SKU tidak ditemukan." }, { status: 404 });

    const result = calculate(data);
    await prisma.$transaction(async (tx) => {
      await tx.hppSnapshot.update({
        where: { id: data.id },
        data: {
          variantId: data.variantId,
          hppUnit: result.hppUnit,
          qty: data.qty,
          costMaterial: data.costMaterial,
          costLabel: data.costLabel,
          costHangtag: data.costHangtag,
          costPackaging: data.costPackaging,
          costSewing: data.costSewing,
          sewingMode: data.sewingMode,
          costOther: data.costOther,
          marginPercent: data.marginPercent,
          sellingPrice: result.sellingPrice,
          profitPerUnit: result.profitPerUnit,
          note: data.note ?? null,
        },
      });
      if (data.applyToVariant) {
        await tx.variant.update({ where: { id: data.variantId }, data: { price: result.sellingPrice } });
        await tx.product.update({ where: { id: variant.productId }, data: { basePrice: result.sellingPrice } });
      }
    });

    await prisma.auditLog.create({
      data: { actorId: admin.id, action: "HPP_CALCULATION_UPDATE", entity: "HppSnapshot", entityId: data.id, after: { hppUnit: result.hppUnit, sellingPrice: result.sellingPrice } },
    });
    return ok({ id: data.id, ...result });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const admin = await requireAdmin();
    const body = (await request.json()) as { id?: string };
    if (!body.id) return NextResponse.json({ ok: false, message: "id perhitungan wajib ada." }, { status: 400 });

    const existing = await prisma.hppSnapshot.findUnique({ where: { id: body.id } });
    if (!existing) return NextResponse.json({ ok: false, message: "Riwayat perhitungan tidak ditemukan." }, { status: 404 });
    await prisma.hppSnapshot.delete({ where: { id: body.id } });
    await prisma.auditLog.create({
      data: { actorId: admin.id, action: "HPP_CALCULATION_DELETE", entity: "HppSnapshot", entityId: body.id, before: { hppUnit: existing.hppUnit } },
    });
    return ok({});
  } catch (error) {
    return errorResponse(error);
  }
}
