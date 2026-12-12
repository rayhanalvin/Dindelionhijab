import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/current-user";
import { heroSlideSchema } from "@/lib/validation";

export async function GET() {
  try {
    await requireAdmin();
    const items = await prisma.heroSlide.findMany({ orderBy: { sortOrder: "asc" } });
    return NextResponse.json({ ok: true, items });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const data = heroSlideSchema.parse(await request.json());
    const created = await prisma.heroSlide.create({
      data: {
        imageUrl: data.imageUrl,
        headline: data.headline,
        subheadline: data.subheadline,
        ctaLabel: data.ctaLabel,
        ctaUrl: data.ctaUrl,
        durationSec: data.durationSec,
        sortOrder: data.sortOrder,
        status: data.status,
        publishAt: data.publishAt ?? null,
      },
    });
    await prisma.auditLog.create({
      data: { actorId: admin.id, action: "HERO_SLIDE_CREATE", entity: "HeroSlide", entityId: created.id, after: { headline: created.headline } },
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
    const data = heroSlideSchema.partial().parse(body);
    const updated = await prisma.heroSlide.update({ where: { id }, data });
    await prisma.auditLog.create({
      data: { actorId: admin.id, action: "HERO_SLIDE_UPDATE", entity: "HeroSlide", entityId: id, after: data as object },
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
    await prisma.heroSlide.delete({ where: { id } });
    await prisma.auditLog.create({
      data: { actorId: admin.id, action: "HERO_SLIDE_DELETE", entity: "HeroSlide", entityId: id },
    });
    return ok({});
  } catch (error) {
    return errorResponse(error);
  }
}
