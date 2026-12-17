import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse, ok } from "@/lib/api";
import { requireUser } from "@/lib/current-user";
import { addressSchema } from "@/lib/validation";

/** Alamat pengiriman milik pengguna (Bab 6 bagian S). */
export async function GET() {
  try {
    const user = await requireUser();
    const items = await prisma.address.findMany({
      where: { userId: user.id },
      orderBy: [{ isDefault: "desc" }, { id: "asc" }],
    });
    return NextResponse.json({ ok: true, items });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const data = addressSchema.parse(await request.json());
    const count = await prisma.address.count({ where: { userId: user.id } });
    const created = await prisma.address.create({
      data: { ...data, userId: user.id, isDefault: count === 0 },
    });
    return ok({ item: created });
  } catch (error) {
    return errorResponse(error);
  }
}

/** Jadikan alamat utama. Alamat lama otomatis tidak menjadi utama lagi. */
export async function PATCH(request: Request) {
  try {
    const user = await requireUser();
    const { id } = (await request.json()) as { id?: string };
    if (!id) return NextResponse.json({ ok: false, message: "id wajib ada." }, { status: 400 });
    const owned = await prisma.address.findFirst({ where: { id, userId: user.id }, select: { id: true } });
    if (!owned) return NextResponse.json({ ok: false, message: "Alamat tidak ditemukan." }, { status: 404 });
    await prisma.$transaction([
      prisma.address.updateMany({ where: { userId: user.id }, data: { isDefault: false } }),
      prisma.address.update({ where: { id, userId: user.id }, data: { isDefault: true } }),
    ]);
    return ok({});
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await requireUser();
    const { id } = (await request.json()) as { id?: string };
    if (!id) return NextResponse.json({ ok: false, message: "id wajib ada." }, { status: 400 });
    await prisma.address.deleteMany({ where: { id, userId: user.id } });
    return ok({});
  } catch (error) {
    return errorResponse(error);
  }
}
