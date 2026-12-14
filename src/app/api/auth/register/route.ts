import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validation";
import { errorResponse } from "@/lib/api";
import { checkRateLimit } from "@/lib/rate-limit";
import { randomToken } from "@/lib/generate";
import { sendEmail, emailShell } from "@/lib/mail";
import { appBaseUrl } from "@/lib/site";

/**
 * Daftar akun pelanggan. Setelah data valid, akun langsung aktif dan bisa
 * dipakai masuk memakai username dan password yang diisi. Verifikasi email
 * TIDAK lagi diwajibkan saat daftar; pelanggan dapat memverifikasi emailnya
 * kapan saja lewat Pengaturan Akun (revisi).
 */
export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for") ?? "lokal";
    const limit = await checkRateLimit(`register:${ip}`, 8, 60 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { ok: false, message: "Terlalu banyak percobaan daftar. Coba lagi nanti." },
        { status: 429 },
      );
    }

    const body = await request.json();
    const data = registerSchema.parse(body);

    const existingUsername = await prisma.user.findUnique({
      where: { username: data.username },
      select: { id: true },
    });
    if (existingUsername) {
      return NextResponse.json(
        { ok: false, message: "Periksa kembali isian kamu.", fieldErrors: { username: "Username sudah digunakan." } },
        { status: 400 },
      );
    }

    const existingEmail = await prisma.user.findUnique({
      where: { email: data.email },
      select: { id: true },
    });
    if (existingEmail) {
      return NextResponse.json(
        { ok: false, message: "Periksa kembali isian kamu.", fieldErrors: { email: "Email sudah digunakan." } },
        { status: 400 },
      );
    }

    const passwordHash = await bcrypt.hash(data.password, 12);

    await prisma.user.create({
      data: {
        name: data.name,
        username: data.username,
        email: data.email,
        whatsapp: data.whatsapp,
        passwordHash,
        role: "PELANGGAN",
        usernameLocked: true,
      },
    });

    // Kirim tautan verifikasi email setelah pendaftaran berhasil. Akun tetap
    // dapat langsung dipakai masuk; verifikasi memperkuat keamanan akun
    // (Bab 6 bagian F). Bila email service belum dikonfigurasi, pengiriman
    // dilewati dan dicatat di log (tidak ada simulasi keberhasilan).
    try {
      const token = randomToken();
      await prisma.verificationToken.create({
        data: {
          identifier: data.email,
          token,
          expires: new Date(Date.now() + 24 * 60 * 60 * 1000),
        },
      });
      await sendEmail({
        to: data.email,
        subject: "Verifikasi email Dindelion Hijab",
        html: emailShell(
          "Verifikasi Email",
          "Klik tombol di bawah untuk mengaktifkan verifikasi akunmu. Tautan berlaku 24 jam.",
          "Verifikasi Email",
          `${appBaseUrl()}/verifikasi-email?token=${token}`,
        ),
      });
    } catch (mailError) {
      console.error("[register] gagal menyiapkan email verifikasi", mailError);
    }

    return NextResponse.json({ ok: true, username: data.username });
  } catch (error) {
    return errorResponse(error);
  }
}
