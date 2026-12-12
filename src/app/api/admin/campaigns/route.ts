import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/current-user";
import { z } from "zod";

const campaignSchema = z.object({
  name: z.string().trim().min(2, "Nama campaign wajib diisi."),
  type: z.string().trim().min(2, "Jenis campaign wajib diisi."),
  description: z.string().trim().max(300).optional(),
  startAt: z.coerce.date(),
  endAt: z.coerce.date(),
  isActive: z.boolean().default(true),
});

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const data = campaignSchema.parse(await request.json());
    if (data.endAt <= data.startAt) {
      return NextResponse.json({ ok: false, message: "Tanggal selesai harus setelah tanggal mulai." }, { status: 400 });
    }
    const created = await prisma.campaign.create({
      data: { name: data.name, type: data.type, description: data.description ?? null, startAt: data.startAt, endAt: data.endAt, isActive: data.isActive },
    });
    await prisma.auditLog.create({
      data: { actorId: admin.id, action: "CAMPAIGN_CREATE", entity: "Campaign", entityId: created.id, after: { name: created.name } },
    });
    return ok({ id: created.id });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const admin = await requireAdmin();
    const { id } = (await request.json()) as { id?: string };
    if (!id) return NextResponse.json({ ok: false, message: "id wajib ada." }, { status: 400 });
    await prisma.campaign.delete({ where: { id } });
    await prisma.auditLog.create({ data: { actorId: admin.id, action: "CAMPAIGN_DELETE", entity: "Campaign", entityId: id } });
    return ok({});
  } catch (error) {
    return errorResponse(error);
  }
}
