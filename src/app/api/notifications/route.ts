import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse, ok } from "@/lib/api";
import { requireUser } from "@/lib/current-user";

/** Daftar notifikasi pengguna yang sedang masuk. */
export async function GET() {
  try {
    const user = await requireUser();
    const items = await prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 30,
    });
    return NextResponse.json({
      ok: true,
      items: items.map((n) => ({
        id: n.id,
        type: n.type,
        title: n.title,
        body: n.body,
        readAt: n.readAt ? n.readAt.toISOString() : null,
        createdAt: n.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    return errorResponse(error);
  }
}

/** Tandai semua notifikasi pengguna sebagai sudah dibaca. */
export async function POST() {
  try {
    const user = await requireUser();
    await prisma.notification.updateMany({
      where: { userId: user.id, readAt: null },
      data: { readAt: new Date() },
    });
    return ok({});
  } catch (error) {
    return errorResponse(error);
  }
}

/** Tandai satu notifikasi sebagai sudah dibaca. */
export async function PATCH(request: Request) {
  try {
    const user = await requireUser();
    const { id } = (await request.json()) as { id?: string };
    if (!id) {
      return NextResponse.json({ ok: false, message: "id wajib ada." }, { status: 400 });
    }
    await prisma.notification.updateMany({
      where: { id, userId: user.id },
      data: { readAt: new Date() },
    });
    return ok({});
  } catch (error) {
    return errorResponse(error);
  }
}

/** Hapus satu notifikasi (kirim id) atau semua notifikasi pengguna. */
export async function DELETE(request: Request) {
  try {
    const user = await requireUser();
    let id: string | undefined;
    try {
      const body = (await request.json()) as { id?: string };
      id = body.id;
    } catch {
      id = undefined;
    }
    if (id) {
      await prisma.notification.deleteMany({ where: { id, userId: user.id } });
    } else {
      await prisma.notification.deleteMany({ where: { userId: user.id } });
    }
    return ok({});
  } catch (error) {
    return errorResponse(error);
  }
}
