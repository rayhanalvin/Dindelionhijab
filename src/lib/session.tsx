"use client";

import {
  SessionProvider as NextAuthSessionProvider,
  useSession as useNextAuthSession,
  signIn,
  signOut,
} from "next-auth/react";
import { useRouter } from "next/navigation";
import { useCallback } from "react";
import type { Role } from "@prisma/client";

export function SessionProvider({ children }: { children: React.ReactNode }) {
  return <NextAuthSessionProvider>{children}</NextAuthSessionProvider>;
}

export interface AppSessionUser {
  id: string;
  username: string | null;
  name: string;
  email: string;
  whatsapp: string | null;
  image?: string | null;
  role: Role;
  emailVerifiedAt: string | null;
}

/**
 * Bungkus useSession dari Auth.js agar seluruh komponen memakai satu API.
 * Sesi asli berasal dari cookie httpOnly yang diperiksa di server (Bab 8).
 */
export function useSession(): {
  user: AppSessionUser | null;
  isAdmin: boolean;
  status: "loading" | "authenticated" | "unauthenticated";
  logout: () => Promise<void>;
  update: () => Promise<unknown>;
  refresh: () => void;
} {
  const { data, status, update } = useNextAuthSession();
  const router = useRouter();

  const logout = useCallback(async () => {
    await signOut({ redirect: false });
    router.replace("/");
    router.refresh();
    window.setTimeout(() => window.location.replace("/"), 50);
  }, [router]);

  const user: AppSessionUser | null = data?.user
    ? {
        id: data.user.id,
        username: data.user.username ?? null,
        name: data.user.name ?? "",
        email: data.user.email ?? "",
        whatsapp: data.user.whatsapp ?? null,
        image: data.user.image,
        role: data.user.role,
        emailVerifiedAt: data.user.emailVerifiedAt ?? null,
      }
    : null;

  return {
    user,
    isAdmin: user?.role === "ADMIN",
    status,
    logout,
    update,
    refresh: () => router.refresh(),
  };
}

export { signIn };
