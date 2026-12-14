import { DefaultSession } from "next-auth";
import type { Role } from "@prisma/client";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: Role;
      username: string | null;
      whatsapp: string | null;
      emailVerifiedAt: string | null;
    } & DefaultSession["user"];
  }

  interface User {
    role?: Role;
    username?: string | null;
    whatsapp?: string | null;
    emailVerifiedAt?: string | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    uid?: string;
    role?: Role;
    username?: string | null;
    whatsapp?: string | null;
    emailVerifiedAt?: string | null;
    avatar?: string | null;
  }
}
