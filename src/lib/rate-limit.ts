import { prisma } from "@/lib/prisma";

/**
 * Rate limit berbasis tabel RateLimit di Neon (bukan layanan luar), sesuai Bab 10.
 * Mengembalikan true bila permintaan diizinkan.
 */
export async function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): Promise<{ allowed: boolean; remaining: number }> {
  const now = new Date();
  const record = await prisma.rateLimit.findUnique({ where: { key } });

  if (!record || record.resetAt < now) {
    await prisma.rateLimit.upsert({
      where: { key },
      update: { count: 1, resetAt: new Date(now.getTime() + windowMs) },
      create: { key, count: 1, resetAt: new Date(now.getTime() + windowMs) },
    });
    return { allowed: true, remaining: limit - 1 };
  }

  if (record.count >= limit) {
    return { allowed: false, remaining: 0 };
  }

  await prisma.rateLimit.update({
    where: { key },
    data: { count: { increment: 1 } },
  });
  return { allowed: true, remaining: limit - record.count - 1 };
}

export function clientKey(prefix: string, identifier: string): string {
  return `${prefix}:${identifier}`;
}
