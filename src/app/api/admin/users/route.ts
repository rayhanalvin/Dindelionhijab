import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/current-user";
import { Role } from "@prisma/client";

/** Ubah peran pengguna, untuk admin saja. */
export async function PUT(request: Request) {
  try {
    const admin = await requireAdmin();
    const { userId, role } = (await request.json()) as {
      userId?: string;
      role?: Role;
    };
    if (!userId || !role) {
      return NextResponse.json({ ok: false, message: "userId dan role wajib ada." }, { status: 400 });
    }
    if (admin.id === userId) {
      return NextResponse.json({ ok: false, message: "Tidak dapat mengubah peran diri sendiri." }, { status: 400 });
    }
    if (role !== "PELANGGAN" && role !== "ADMIN") {
      return NextResponse.json({ ok: false, message: "Peran tidak dikenal." }, { status: 400 });
    }
    await prisma.user.update({ where: { id: userId }, data: { role } });
    await prisma.auditLog.create({
      data: { actorId: admin.id, action: "USER_ROLE_UPDATE", entity: "User", entityId: userId, after: { role } },
    });
    return ok({});
  } catch (error) {
    return errorResponse(error);
  }
}
