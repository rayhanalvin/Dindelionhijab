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
      update: { title: data.title, body: data.body, imageUrl: data.imageUrl ?? "", status: data.status, publishAt: data.publishAt ?? null },
      create: { key: data.key, title: data.title, body: data.body, imageUrl: data.imageUrl ?? "", status: data.status, publishAt: data.publishAt ?? null },
    });

    await prisma.auditLog.create({
      data: { actorId: admin.id, action: "CONTENT_UPDATE", entity: "ContentBlock", entityId: block.key, after: { status: block.status } },
    });
    return ok({});
  } catch (error) {
    return errorResponse(error);
  }
}
