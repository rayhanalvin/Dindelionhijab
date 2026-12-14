import { auth } from "@/auth";
import type { Role } from "@prisma/client";

export interface CurrentUser {
  id: string;
  username: string | null;
  name: string;
  email: string;
  whatsapp: string | null;
  image?: string | null;
  role: Role;
  emailVerifiedAt: string | null;
}

/** Sesi server dari Auth.js. Semua pemeriksaan peran dilakukan di sini (Bab 8). */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await auth();
  if (!session?.user?.id) return null;
  return {
    id: session.user.id,
    username: session.user.username ?? null,
    name: session.user.name ?? "",
    email: session.user.email ?? "",
    whatsapp: session.user.whatsapp ?? null,
    image: session.user.image,
    role: session.user.role,
    emailVerifiedAt: session.user.emailVerifiedAt ?? null,
  };
}

export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) throw new Error("UNAUTHORIZED");
  return user;
}

export async function requireAdmin(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") throw new Error("FORBIDDEN");
  return user;
}
