import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/current-user";
import { supplierSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const data = supplierSchema.parse(await request.json());
    const created = await prisma.supplier.create({
      data: {
        name: data.name,
        contact: data.contact,
        phone: data.phone,
        email: data.email || null,
        price: data.price,
        moq: data.moq,
        leadTimeDays: data.leadTimeDays,
        qualityScore: data.qualityScore,
      },
    });
    await prisma.auditLog.create({
      data: { actorId: admin.id, action: "SUPPLIER_CREATE", entity: "Supplier", entityId: created.id, after: { name: created.name } },
    });
    return ok({ id: created.id });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await requireAdmin();
    const body = (await request.json()) as Record<string, unknown>;
    const { id } = body;
    if (!id || typeof id !== "string") {
      return NextResponse.json({ ok: false, message: "id wajib ada." }, { status: 400 });
    }
    const data = supplierSchema.partial().parse(body);
    await prisma.supplier.update({
      where: { id },
      data: { ...data, email: data.email || undefined },
    });
    await prisma.auditLog.create({
      data: { actorId: admin.id, action: "SUPPLIER_UPDATE", entity: "Supplier", entityId: id, after: data as object },
    });
    return ok({});
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const admin = await requireAdmin();
    const { id } = (await request.json()) as { id?: string };
    if (!id) {
      return NextResponse.json({ ok: false, message: "id wajib ada." }, { status: 400 });
    }
    // Supplier yang sudah dipakai batch diarsipkan (soft delete) agar riwayat aman.
    const used = await prisma.productionBatch.count({ where: { supplierId: id } });
    if (used > 0) {
      await prisma.supplier.update({ where: { id }, data: { name: `[Arsip] ${(await prisma.supplier.findUnique({ where: { id } }))?.name ?? ""}` } });
      await prisma.auditLog.create({
        data: { actorId: admin.id, action: "SUPPLIER_ARCHIVE", entity: "Supplier", entityId: id },
      });
      return ok({ archived: true });
    }
    await prisma.supplier.delete({ where: { id } });
    await prisma.auditLog.create({
      data: { actorId: admin.id, action: "SUPPLIER_DELETE", entity: "Supplier", entityId: id },
    });
    return ok({});
  } catch (error) {
    return errorResponse(error);
  }
}
