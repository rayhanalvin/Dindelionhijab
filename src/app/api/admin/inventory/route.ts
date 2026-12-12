import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/current-user";
import { z } from "zod";

const purchaseSchema = z.object({
  variantId: z.string().min(1, "Pilih varian."),
  qty: z.number().int().min(1, "Jumlah barang minimal 1."),
  hppPerUnit: z.number().int().min(0, "HPP per unit tidak boleh negatif."),
  date: z.coerce.date().optional(),
  note: z.string().trim().max(500).optional(),
});

/**
 * Catat pembelian/persediaan barang per SKU (Bab 6 bagian W). Total modal
 * dihitung otomatis (qty * HPP per unit). Stok siap bertambah dan tercatat
 * sebagai StockMovement MASUK agar persediaan, HPP, dan Finance tersinkron.
 * Modal persediaan TIDAK dicatat sebagai modal usaha (Capital) agar tidak
 * terjadi pencatatan ganda.
 */
export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const data = purchaseSchema.parse(await request.json());
    const totalCost = data.qty * data.hppPerUnit;

    const variant = await prisma.variant.findUnique({ where: { id: data.variantId } });
    if (!variant) {
      return NextResponse.json({ ok: false, message: "Varian tidak ditemukan." }, { status: 404 });
    }

    const purchase = await prisma.$transaction(async (tx) => {
      const created = await tx.inventoryPurchase.create({
        data: {
          variantId: data.variantId,
          qty: data.qty,
          hppPerUnit: data.hppPerUnit,
          totalCost,
          date: data.date ?? new Date(),
          note: data.note ?? null,
        },
      });
      await tx.variant.update({
        where: { id: data.variantId },
        data: { stokSiap: { increment: data.qty } },
      });
      await tx.hppSnapshot.create({
        data: { variantId: data.variantId, hppUnit: data.hppPerUnit },
      });
      await tx.stockMovement.create({
        data: {
          variantId: data.variantId,
          type: "MASUK",
          qty: data.qty,
          refType: "PURCHASE",
          refId: created.id,
          note: data.note ?? "Persediaan masuk",
        },
      });
      return created;
    });

    await prisma.auditLog.create({
      data: {
        actorId: admin.id,
        action: "INVENTORY_PURCHASE_CREATE",
        entity: "InventoryPurchase",
        entityId: purchase.id,
        after: { variantId: data.variantId, qty: data.qty, totalCost },
      },
    });
    return ok({ id: purchase.id, totalCost });
  } catch (error) {
    return errorResponse(error);
  }
}

/** Ubah catatan pembelian (jumlah, HPP, tanggal, catatan) dengan penyesuaian stok. */
export async function PATCH(request: Request) {
  try {
    const admin = await requireAdmin();
    const body = (await request.json()) as { id?: string } & Record<string, unknown>;
    if (!body.id) return NextResponse.json({ ok: false, message: "id wajib ada." }, { status: 400 });

    const existing = await prisma.inventoryPurchase.findUnique({ where: { id: body.id } });
    if (!existing) return NextResponse.json({ ok: false, message: "Data tidak ditemukan." }, { status: 404 });

    const data = purchaseSchema.parse({
      ...body,
      variantId: body.variantId ?? existing.variantId,
    });
    const totalCost = data.qty * data.hppPerUnit;
    const delta = data.qty - existing.qty;

    await prisma.$transaction(async (tx) => {
      await tx.inventoryPurchase.update({
        where: { id: body.id },
        data: {
          variantId: data.variantId,
          qty: data.qty,
          hppPerUnit: data.hppPerUnit,
          totalCost,
          date: data.date ?? existing.date,
          note: data.note ?? null,
        },
      });
      if (delta !== 0 && data.variantId === existing.variantId) {
        await tx.variant.update({
          where: { id: data.variantId },
          data: { stokSiap: { increment: delta } },
        });
        await tx.stockMovement.create({
          data: {
            variantId: data.variantId,
            type: delta > 0 ? "MASUK" : "KELUAR",
            qty: delta,
            refType: "PURCHASE_ADJUST",
            refId: `${body.id}-${Date.now()}`,
            note: "Penyesuaian persediaan",
          },
        });
      }
    });
    await prisma.auditLog.create({
      data: { actorId: admin.id, action: "INVENTORY_PURCHASE_UPDATE", entity: "InventoryPurchase", entityId: body.id },
    });
    return ok({});
  } catch (error) {
    return errorResponse(error);
  }
}

/** Hapus catatan pembelian; stok dikurangi kembali agar sesuai. */
export async function DELETE(request: Request) {
  try {
    const admin = await requireAdmin();
    const { id } = (await request.json()) as { id?: string };
    if (!id) return NextResponse.json({ ok: false, message: "id wajib ada." }, { status: 400 });
    const existing = await prisma.inventoryPurchase.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ ok: false, message: "Data tidak ditemukan." }, { status: 404 });

    await prisma.$transaction(async (tx) => {
      await tx.variant.update({
        where: { id: existing.variantId },
        data: { stokSiap: { decrement: existing.qty } },
      });
      await tx.stockMovement.create({
        data: {
          variantId: existing.variantId,
          type: "KELUAR",
          qty: -existing.qty,
          refType: "PURCHASE_DELETE",
          refId: `${id}-${Date.now()}`,
          note: "Persediaan dihapus",
        },
      });
      await tx.inventoryPurchase.delete({ where: { id } });
    });
    await prisma.auditLog.create({
      data: { actorId: admin.id, action: "INVENTORY_PURCHASE_DELETE", entity: "InventoryPurchase", entityId: id },
    });
    return ok({});
  } catch (error) {
    return errorResponse(error);
  }
}
