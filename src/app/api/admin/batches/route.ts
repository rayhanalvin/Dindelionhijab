import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/current-user";
import { batchSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const data = batchSchema.parse(await request.json());
    const existing = await prisma.productionBatch.findUnique({ where: { code: data.code } });
    if (existing) {
      return NextResponse.json({ ok: false, message: "Kode batch sudah dipakai." }, { status: 400 });
    }
    const created = await prisma.productionBatch.create({
      data: {
        code: data.code,
        productId: data.productId,
        supplierId: data.supplierId ?? null,
        qtyOrdered: data.qtyOrdered,
        costMaterial: data.costMaterial,
        costLabel: data.costLabel,
        costHangtag: data.costHangtag,
        costPackaging: data.costPackaging,
        costOther: data.costOther,
        status: "PROTOTYPE",
        qcStatus: "MENUNGGU",
      },
    });
    await prisma.auditLog.create({
      data: { actorId: admin.id, action: "BATCH_CREATE", entity: "ProductionBatch", entityId: created.id, after: { code: created.code } },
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
    const allowed = ["qtyReceived", "qtyPassedQc", "qcStatus", "status"] as const;
    const data: Record<string, unknown> = {};
    for (const key of allowed) if (key in body) data[key] = body[key];
    await prisma.productionBatch.update({ where: { id }, data });
    await prisma.auditLog.create({
      data: { actorId: admin.id, action: "BATCH_UPDATE", entity: "ProductionBatch", entityId: id, after: data as object },
    });
    return ok({});
  } catch (error) {
    return errorResponse(error);
  }
}
