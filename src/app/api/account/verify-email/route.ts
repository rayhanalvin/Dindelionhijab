import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse, ok } from "@/lib/api";
import { requireUser } from "@/lib/current-user";
import { randomToken } from "@/lib/generate";
import { sendEmail, emailShell } from "@/lib/mail";
import { checkRateLimit } from "@/lib/rate-limit";

const VERIFY_HOURS = 24;

/**
 * Kirim tautan verifikasi email untuk akun yang sedang masuk. Dipakai dari
 * Pengaturan Akun bila pelanggan ingin memverifikasi emailnya (revisi).
 */
export async function POST() {
  try {
    const me = await requireUser();

    const limit = await checkRateLimit(`verify-self:${me.id}`, 5, 60 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { ok: false, message: "Terlalu banyak permintaan. Coba lagi nanti." },
        { status: 429 },
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: me.id },
      select: { email: true, emailVerified: true },
    });
    if (!user) {
      return NextResponse.json({ ok: false, message: "Akun tidak ditemukan." }, { status: 404 });
    }
    if (user.emailVerified) {
      return ok({ alreadyVerified: true });
    }

    const token = randomToken();
    await prisma.verificationToken.create({
      data: {
        identifier: user.email,
        token,
        expires: new Date(Date.now() + VERIFY_HOURS * 60 * 60 * 1000),
      },
    });

    const base = process.env.NEXT_PUBLIC_APP_URL ?? process.env.AUTH_URL ?? "http://localhost:3000";
    await sendEmail({
      to: user.email,
      subject: "Verifikasi email Dindelion Hijab",
      html: emailShell(
        "Verifikasi Email",
        "Klik tombol di bawah untuk memverifikasi email akunmu.",
        "Verifikasi Email",
        `${base}/verifikasi-email?token=${token}`,
      ),
    });

    return ok({ sent: true });
  } catch (error) {
    return errorResponse(error);
  }
}
