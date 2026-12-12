import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { errorResponse } from "@/lib/api";
import { resetPasswordSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const data = resetPasswordSchema.parse(await request.json());

    const record = await prisma.verificationToken.findUnique({ where: { token: data.token } });
    if (!record || record.expires < new Date() || !record.identifier.startsWith("reset:")) {
      return NextResponse.json(
        { ok: false, message: "Tautan reset tidak berlaku. Minta tautan baru." },
        { status: 400 },
      );
    }

    const email = record.identifier.replace("reset:", "");
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json(
        { ok: false, message: "Tautan reset tidak berlaku. Minta tautan baru." },
        { status: 400 },
      );
    }

    // Password baru tidak boleh sama dengan password lama (Bab 6 bagian F).
    if (user.passwordHash && (await bcrypt.compare(data.password, user.passwordHash))) {
      return NextResponse.json(
        { ok: false, message: "Periksa kembali isian kamu.", fieldErrors: { password: "Password baru tidak boleh sama dengan password lama." } },
        { status: 400 },
      );
    }

    const passwordHash = await bcrypt.hash(data.password, 12);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash, failedLogin: 0, lockedUntil: null },
    });
    // Token sekali pakai: hapus setelah dipakai.
    await prisma.verificationToken.delete({ where: { token: data.token } });

    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
