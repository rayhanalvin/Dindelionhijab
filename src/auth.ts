import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";
import { createHash, randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validation";
import type { Role } from "@prisma/client";

const MAX_FAILED = 5;
const LOCK_MINUTES = 15;

/**
 * Rahasia sesi Auth.js. Diambil dari AUTH_SECRET (atau NEXTAUTH_SECRET lama).
 * Nilai kosong dianggap tidak ada karena Auth.js menolak secret kosong dan
 * berhenti dengan "problem with the server configuration" (Bab 8).
 *
 * Bila Vercel belum mengisi AUTH_SECRET, dipakai nilai turunan yang stabil
 * antar-invocation (bukan acak per proses) agar login tetap berfungsi, dihitung
 * dari variabel server yang sudah ada sehingga TIDAK ada kunci di repo (Bab 8).
 * Pesan error ditulis jelas di log: isi AUTH_SECRET lalu redeploy.
 */
function resolveAuthSecret(): string {
  const fromEnv =
    process.env.AUTH_SECRET?.trim() ||
    process.env.NEXTAUTH_SECRET?.trim() ||
    process.env.AUTH_SECRET_1?.trim();
  if (fromEnv) return fromEnv;

  console.error(
    "[auth] AUTH_SECRET (atau NEXTAUTH_SECRET) belum diisi. Sesi memakai rahasia turunan sementara agar situs tetap dapat diakses. Isi AUTH_SECRET di Environment Variables Vercel lalu redeploy.",
  );

  const material =
    process.env.AUTH_GOOGLE_SECRET?.trim() ||
    process.env.DATABASE_URL?.trim() ||
    process.env.DIRECT_URL?.trim();
  if (material) {
    return createHash("sha256")
      .update(`dindelion-session-secret:${material}`)
      .digest("hex");
  }

  // Tidak ada satu pun variabel server sebagai bahan; ini konfigurasi yang
  // sangat salah. Pakai rahasia acak agar proses tetap berjalan.
  return randomBytes(32).toString("hex");
}

/**
 * Normalisasi AUTH_URL/NEXTAUTH_URL. next-auth v5 memakai AUTH_URL tanpa
 * try/catch (`new URL(...)`), sehingga nilai kosong, tidak sah, atau
 * "http://localhost:3000" yang terbawa ke Vercel merusak cookie dan
 * pengalihan. Bila tidak sah, variabel dibersihkan agar Auth.js memakai
 * host permintaan sebenarnya dari Vercel (Bab 8, Bab 10).
 */
function normalizeAuthUrlEnv() {
  const raw = process.env.AUTH_URL ?? process.env.NEXTAUTH_URL;
  if (!raw) return;
  const value = raw.trim();
  let parsed: URL | null = null;
  try {
    parsed = new URL(value);
  } catch {
    parsed = null;
  }
  const isHttp = parsed?.protocol === "http:" || parsed?.protocol === "https:";
  const isLocalhost =
    parsed?.hostname === "localhost" ||
    parsed?.hostname === "127.0.0.1" ||
    parsed?.hostname === "0.0.0.0";
  // Di produksi, AUTH_URL harus domain publik. Nilai localhost yang terbawa
  // dari berkas .env lokal merusak cookie dan pengalihan di Vercel.
  const localhostInProduction = process.env.NODE_ENV === "production" && isLocalhost;
  if (!parsed || !isHttp || localhostInProduction) {
    console.warn(
      `[auth] AUTH_URL/NEXTAUTH_URL tidak sah untuk lingkungan ini ("${raw}"). Memakai host permintaan sebenarnya.`,
    );
    delete process.env.AUTH_URL;
    delete process.env.NEXTAUTH_URL;
  }
}

normalizeAuthUrlEnv();

/**
 * Ubah nilai User.image menjadi penanda avatar yang ramping untuk sesi.
 * Bila foto tersimpan sebagai data URL (di database), sesi hanya menyimpan URL
 * endpoint penyaji foto agar cookie JWT tetap kecil. URL biasa (Vercel Blob)
 * dipakai apa adanya (Bab 8).
 */
function avatarPointer(image: string | null, userId: string | null | undefined): string | null {
  if (!image) return null;
  if (image.startsWith("data:")) {
    return userId ? `/api/avatar/${userId}` : null;
  }
  return image;
}

/**
 * Periksa kelengkapan konfigurasi Google OAuth. Bila Client ID/Secret kosong
 * atau jelas salah bentuk (mis. bukan berakhiran .apps.googleusercontent.com),
 * tulis peringatan jelas di log server agar akar error "invalid_client"
 * ("The OAuth client was not found") mudah ditemukan (Bab 8).
 */
function checkGoogleConfig() {
  const id = process.env.AUTH_GOOGLE_ID?.trim();
  const secret = process.env.AUTH_GOOGLE_SECRET?.trim();
  if (!id && !secret) return; // Google tidak dipakai.
  if (!id || !secret) {
    console.error(
      "[auth] AUTH_GOOGLE_ID atau AUTH_GOOGLE_SECRET belum lengkap. Google login akan gagal.",
    );
    return;
  }
  if (!id.endsWith(".apps.googleusercontent.com")) {
    console.error(
      "[auth] AUTH_GOOGLE_ID tampaknya bukan Client ID valid (harus berakhiran .apps.googleusercontent.com). Google akan menolak dengan 401 invalid_client.",
    );
  }
}

checkGoogleConfig();

/** Kunci akun 15 menit setelah 5 kali salah password (Bab 6 bagian E). */
async function registerFailedLogin(userId: string, current: number) {
  const failed = current + 1;
  const shouldLock = failed >= MAX_FAILED;
  await prisma.user.update({
    where: { id: userId },
    data: {
      failedLogin: shouldLock ? 0 : failed,
      lockedUntil: shouldLock
        ? new Date(Date.now() + LOCK_MINUTES * 60 * 1000)
        : undefined,
    },
  });
  return shouldLock;
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  secret: resolveAuthSecret(),
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 30 },
  pages: { signIn: "/login" },
  trustHost: true,
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
      // Google memverifikasi email, jadi email yang sama ditautkan ke akun
      // yang sudah ada untuk mencegah duplikasi akun (Bab 6 bagian E).
      allowDangerousEmailAccountLinking: true,
    }),
    Credentials({
      credentials: {
        identifier: { label: "Username atau email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(raw) {
        const parsed = loginSchema.safeParse(raw);
        if (!parsed.success) return null;
        const { identifier, password } = parsed.data;

        const user = await prisma.user.findFirst({
          where: {
            OR: [
              { email: identifier.toLowerCase() },
              { username: identifier.toLowerCase() },
            ],
          },
        });
        if (!user || !user.passwordHash) return null;

        if (user.lockedUntil && user.lockedUntil > new Date()) {
          throw new Error("ACCOUNT_LOCKED");
        }

        const ok = await bcrypt.compare(password, user.passwordHash);
        if (!ok) {
          const locked = await registerFailedLogin(user.id, user.failedLogin);
          throw new Error(locked ? "ACCOUNT_LOCKED" : "INVALID_CREDENTIALS");
        }

        // Verifikasi email tidak lagi menghalangi masuk. Akun langsung aktif
        // setelah daftar; pelanggan dapat memverifikasi email kapan saja lewat
        // Pengaturan Akun (revisi).

        await prisma.user.update({
          where: { id: user.id },
          data: { failedLogin: 0, lockedUntil: null },
        });

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          role: user.role,
          username: user.username,
          whatsapp: user.whatsapp,
          emailVerifiedAt: user.emailVerified ? user.emailVerified.toISOString() : null,
        };
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      // Pengguna Google: tandai email terverifikasi. Bila belum punya username,
      // arahkan ke halaman Lengkapi Username sebelum bertransaksi (Bab 6 E).
      if (account?.provider === "google" && user.id) {
        const dbUser = await prisma.user.findUnique({ where: { id: user.id } });
        if (dbUser && !dbUser.emailVerified) {
          await prisma.user.update({
            where: { id: user.id },
            data: { emailVerified: new Date() },
          });
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as { role?: Role }).role ?? "PELANGGAN";
        token.username = (user as { username?: string | null }).username ?? null;
        token.whatsapp = (user as { whatsapp?: string | null }).whatsapp ?? null;
        token.emailVerifiedAt = (user as { emailVerifiedAt?: string | null }).emailVerifiedAt ?? null;
        token.avatar = avatarPointer((user as { image?: string | null }).image ?? null, user.id ?? token.sub);
        token.uid = user.id ?? token.sub;
      }

      // NextAuth menyalin gambar akun ke `token.picture`. Bila foto disimpan
      // sebagai data URL di database (20 KB lebih), token JWT membengkak,
      // cookie terpecah menjadi banyak bagian, dan sesi gagal dibaca sehingga
      // akses admin ditolak. Selalu ganti dengan penanda ramping (Bab 8).
      token.picture = avatarPointer(
        typeof token.picture === "string" ? token.picture : null,
        String(token.uid ?? token.sub ?? ""),
      );

      // Peran dan data akun SELALU diambil ulang dari database pada setiap
      // permintaan. Sebelumnya nilai ini hanya diisi sekali saat login, sehingga
      // token dapat menyimpan peran yang basi (mis. akun diangkat menjadi Admin
      // tetapi token masih PELANGGAN) dan menolak akses admin dengan 403.
      // Keputusan akses harus mengikuti database, bukan isi token lama (Bab 8).
      if (token.uid) {
        try {
          const dbUser = await prisma.user.findUnique({
            where: { id: String(token.uid) },
            select: { role: true, username: true, emailVerified: true, image: true, whatsapp: true },
          });
          if (dbUser) {
            token.role = dbUser.role;
            token.username = dbUser.username;
            token.whatsapp = dbUser.whatsapp;
            token.emailVerifiedAt = dbUser.emailVerified ? dbUser.emailVerified.toISOString() : null;
            token.avatar = avatarPointer(dbUser.image, String(token.uid));
          } else {
            // Akun sudah tidak ada: jangan pertahankan hak akses apa pun.
            token.role = "PELANGGAN";
            token.username = null;
          }
        } catch (error) {
          // Koneksi database sesaat gagal (mis. Neon cold start). Pertahankan
          // isi token yang ada agar sesi tidak ikut gagal total.
          console.error("[auth] gagal menyegarkan peran dari database", error);
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.uid ?? token.sub ?? "");
        session.user.role = (token.role as Role) ?? "PELANGGAN";
        session.user.username = (token.username as string | null) ?? null;
        session.user.whatsapp = (token.whatsapp as string | null) ?? null;
        session.user.emailVerifiedAt = (token.emailVerifiedAt as string | null) ?? null;
        session.user.image = (token.avatar as string | null) ?? session.user.image ?? null;
      }
      return session;
    },
  },
});

export type { Role };
