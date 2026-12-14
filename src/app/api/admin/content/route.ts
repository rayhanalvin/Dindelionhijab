import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/current-user";
import { contentBlockSchema } from "@/lib/validation";

/** Simpan konten CMS (Draft, Published, jadwal publikasi) (Bab 6 bagian AB). */
export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const data = contentBlockSchema.parse(await request.json());

    const block = await prisma.contentBlock.upsert({
      where: { key: data.key },
      update: {
        title: data.title,
        body: data.body,
        imageUrl: data.imageUrl ?? "",
        layout: data.layout,
        status: data.status,
        publishAt: data.publishAt ?? null,
      },
      create: {
        key: data.key,
        title: data.title,
        body: data.body,
        imageUrl: data.imageUrl ?? "",
        layout: data.layout,
        status: data.status,
        publishAt: data.publishAt ?? null,
      },
    });

    await prisma.auditLog.create({
      data: { actorId: admin.id, action: "CONTENT_UPDATE", entity: "ContentBlock", entityId: block.key, after: { status: block.status, layout: block.layout } },
    });
    return ok({});
  } catch (error) {
    return errorResponse(error);
  }
}

/** Hapus blok konten yang dapat dikelola admin. */
export async function DELETE(request: Request) {
  try {
    const admin = await requireAdmin();
    const { key } = (await request.json()) as { key?: string };
    if (!key) return NextResponse.json({ ok: false, message: "key wajib ada." }, { status: 400 });
    await prisma.contentBlock.delete({ where: { key } });
    await prisma.auditLog.create({
      data: { actorId: admin.id, action: "CONTENT_DELETE", entity: "ContentBlock", entityId: key },
    });
    return ok({});
  } catch (error) {
    return errorResponse(error);
  }
}
