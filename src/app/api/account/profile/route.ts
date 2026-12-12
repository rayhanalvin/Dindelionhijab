import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { errorResponse, ok } from "@/lib/api";
import { requireUser } from "@/lib/current-user";
import { usernameSchema, passwordSchema } from "@/lib/validation";
import { z } from "zod";

const profileSchema = z.object({
  name: z.string().trim().min(2, "Nama lengkap wajib diisi."),
  whatsapp: z.string().trim().min(8, "Nomor WhatsApp wajib diisi.").optional(),
  username: usernameSchema.optional(),
});

const passwordSchemaFull = z.object({
  oldPassword: z.string().min(1, "Masukkan password lama."),
  newPassword: passwordSchema,
});

/** Ubah profil. Username hanya dapat diubah satu kali (Bab 6 bagian S). */
export async function PATCH(request: Request) {
  try {
    const me = await requireUser();
    const body = (await request.json()) as Record<string, unknown>;

    if (body.oldPassword || body.newPassword) {
      const parsed = passwordSchemaFull.parse(body);
      const user = await prisma.user.findUnique({ where: { id: me.id } });
      if (!user?.passwordHash || !(await bcrypt.compare(parsed.oldPassword, user.passwordHash))) {
        return NextResponse.json(
          { ok: false, message: "Periksa kembali isian kamu.", fieldErrors: { oldPassword: "Password lama salah." } },
          { status: 400 },
        );
      }
      if (await bcrypt.compare(parsed.newPassword, user.passwordHash)) {
        return NextResponse.json(
          { ok: false, message: "Periksa kembali isian kamu.", fieldErrors: { newPassword: "Password baru tidak boleh sama dengan password lama." } },
          { status: 400 },
        );
      }
      const passwordHash = await bcrypt.hash(parsed.newPassword, 12);
      await prisma.user.update({ where: { id: me.id }, data: { passwordHash } });
      return ok({});
    }

    const parsed = profileSchema.parse(body);
    const user = await prisma.user.findUnique({ where: { id: me.id } });
    if (!user) return NextResponse.json({ ok: false, message: "Akun tidak ditemukan." }, { status: 404 });

    const data: { name: string; whatsapp?: string; username?: string; usernameLocked?: boolean } = {
      name: parsed.name,
      whatsapp: parsed.whatsapp,
    };

    if (parsed.username && parsed.username !== user.username) {
      if (user.usernameLocked) {
        return NextResponse.json(
          { ok: false, message: "Periksa kembali isian kamu.", fieldErrors: { username: "Username hanya dapat diubah satu kali." } },
          { status: 400 },
        );
      }
      const taken = await prisma.user.findUnique({ where: { username: parsed.username }, select: { id: true } });
      if (taken && taken.id !== me.id) {
        return NextResponse.json(
          { ok: false, message: "Periksa kembali isian kamu.", fieldErrors: { username: "Username sudah digunakan." } },
          { status: 400 },
        );
      }
      data.username = parsed.username;
      data.usernameLocked = true;
    }

    await prisma.user.update({ where: { id: me.id }, data });
    return ok({});
  } catch (error) {
    return errorResponse(error);
  }
}
