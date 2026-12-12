import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse } from "@/lib/api";
import { randomToken } from "@/lib/generate";
import { sendEmail, emailShell } from "@/lib/mail";
import { checkRateLimit } from "@/lib/rate-limit";

const VERIFY_HOURS = 24;

export async function POST(request: Request) {
  try {
    const { token } = (await request.json()) as { token?: string };
    if (!token) {
      return NextResponse.json({ ok: false, message: "Tautan tidak lengkap." }, { status: 400 });
    }

    const record = await prisma.verificationToken.findUnique({ where: { token } });
    if (!record || record.expires < new Date()) {
      return NextResponse.json(
        { ok: false, message: "Tautan verifikasi tidak berlaku. Minta tautan baru." },
        { status: 400 },
      );
    }

    await prisma.user.update({
      where: { email: record.identifier },
      data: { emailVerified: new Date() },
    });
    await prisma.verificationToken.delete({ where: { token } });

    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PUT(request: Request) {
  // Kirim ulang tautan verifikasi.
  try {
    const { email } = (await request.json()) as { email?: string };
    if (!email) {
      return NextResponse.json({ ok: false, message: "Email wajib diisi." }, { status: 400 });
    }
    const ip = request.headers.get("x-forwarded-for") ?? "lokal";
    const limit = await checkRateLimit(`verify-resend:${ip}`, 5, 60 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { ok: false, message: "Terlalu banyak permintaan. Coba lagi nanti." },
        { status: 429 },
      );
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (user && !user.emailVerified) {
      const token = randomToken();
      await prisma.verificationToken.create({
        data: { identifier: email, token, expires: new Date(Date.now() + VERIFY_HOURS * 60 * 60 * 1000) },
      });
      const base = process.env.NEXT_PUBLIC_APP_URL ?? process.env.AUTH_URL ?? "http://localhost:3000";
      await sendEmail({
        to: email,
        subject: "Verifikasi email Dindelion Hijab",
        html: emailShell(
          "Verifikasi Email",
          "Klik tombol di bawah untuk mengaktifkan akunmu.",
          "Verifikasi Email",
          `${base}/verifikasi-email?token=${token}`,
        ),
      });
    }
    // Pesan umum yang sama untuk email terdaftar dan tidak terdaftar.
    return NextResponse.json({
      ok: true,
      message: "Bila email terdaftar dan belum aktif, kami sudah mengirim tautan verifikasi.",
    });
  } catch (error) {
    return errorResponse(error);
  }
}
