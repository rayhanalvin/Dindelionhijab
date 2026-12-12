import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse } from "@/lib/api";
import { requireUser } from "@/lib/current-user";
import { completeUsernameSchema } from "@/lib/validation";

/** Pengguna Google baru wajib melengkapi username unik (Bab 6 bagian E). */
export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const data = completeUsernameSchema.parse(await request.json());

    const taken = await prisma.user.findUnique({
      where: { username: data.username },
      select: { id: true },
    });
    if (taken && taken.id !== user.id) {
      return NextResponse.json(
        { ok: false, message: "Periksa kembali isian kamu.", fieldErrors: { username: "Username sudah digunakan." } },
        { status: 400 },
      );
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { username: data.username, usernameLocked: true },
    });

    return NextResponse.json({ ok: true, username: data.username });
  } catch (error) {
    return errorResponse(error);
  }
}
