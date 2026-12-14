import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse } from "@/lib/api";
import { forgotPasswordSchema } from "@/lib/validation";
import { randomToken } from "@/lib/generate";
import { sendEmail, emailShell } from "@/lib/mail";
import { checkRateLimit } from "@/lib/rate-limit";
import { appBaseUrl } from "@/lib/site";

const RESET_MINUTES = 60;

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for") ?? "lokal";
    const limit = await checkRateLimit(`forgot:${ip}`, 5, 60 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { ok: false, message: "Terlalu banyak permintaan. Coba lagi nanti." },
        { status: 429 },
      );
    }

    const data = forgotPasswordSchema.parse(await request.json());
    const user = await prisma.user.findUnique({ where: { email: data.email } });

    if (user) {
      // Hapus token reset lama milik email ini agar hanya satu yang berlaku.
      await prisma.verificationToken.deleteMany({ where: { identifier: `reset:${data.email}` } });
      const token = randomToken();
      await prisma.verificationToken.create({
        data: {
          identifier: `reset:${data.email}`,
          token,
          expires: new Date(Date.now() + RESET_MINUTES * 60 * 1000),
        },
      });
      const base = appBaseUrl();
      const sent = await sendEmail({
        to: data.email,
        subject: "Reset password Dindelion Hijab",
        html: emailShell(
          "Reset Password",
          "Klik tombol di bawah untuk membuat password baru. Tautan berlaku 60 menit dan hanya bisa dipakai sekali.",
          "Buat Password Baru",
          `${base}/reset-password?token=${token}`,
        ),
      });
      // Bila email service belum dikonfigurasi, jangan tampilkan seolah terkirim.
      if (!sent) {
        return NextResponse.json({
          ok: true,
          delivered: false,
          message:
            "Email service belum dikonfigurasi di server, sehingga tautan reset belum dapat dikirim. Hubungi admin (lihat docs/email-setup.md).",
        });
      }
    }

    // Pesan sama untuk email terdaftar dan tidak terdaftar (Bab 6 bagian F).
    return NextResponse.json({
      ok: true,
      delivered: true,
      message: "Bila email terdaftar, kami sudah mengirim tautan reset ke alamat itu.",
    });
  } catch (error) {
    return errorResponse(error);
  }
}
