import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/current-user";
import { z } from "zod";

const imageSchema = z.object({
  imageUrl: z.string().trim().default(""),
  altText: z.string().trim().max(160).default(""),
  speedSec: z.number().int().min(5).max(120).default(30),
  sortOrder: z.number().int().min(0).default(0),
  status: z.enum(["DRAFT", "PUBLISHED"]).default("PUBLISHED"),
});

export async function GET() {
  try {
    await requireAdmin();
    const items = await prisma.runningImage.findMany({ orderBy: { sortOrder: "asc" } });
    return NextResponse.json({ ok: true, items });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const data = imageSchema.parse(await request.json());
    const created = await prisma.runningImage.create({ data });
    await prisma.auditLog.create({
      data: { actorId: admin.id, action: "RUNNING_IMAGE_CREATE", entity: "RunningImage", entityId: created.id, after: { imageUrl: created.imageUrl } },
    });
    return ok({ item: created });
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
    const data = imageSchema.partial().parse(body);
    const updated = await prisma.runningImage.update({ where: { id }, data });
    await prisma.auditLog.create({
      data: { actorId: admin.id, action: "RUNNING_IMAGE_UPDATE", entity: "RunningImage", entityId: id, after: data as object },
    });
    return ok({ item: updated });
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
    await prisma.runningImage.delete({ where: { id } });
    await prisma.auditLog.create({
      data: { actorId: admin.id, action: "RUNNING_IMAGE_DELETE", entity: "RunningImage", entityId: id },
    });
    return ok({});
  } catch (error) {
    return errorResponse(error);
  }
}
