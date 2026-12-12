import { NextResponse } from "next/server";
import { errorResponse, ok } from "@/lib/api";
import { requireUser } from "@/lib/current-user";
import { waitlistSchema } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";
import { prisma } from "@/lib/prisma";

/** Waitlist untuk produk Coming Soon (Bab 6 bagian AA). */
export async function POST(request: Request) {
  try {
    const limit = await checkRateLimit(`waitlist:${request.headers.get("x-forwarded-for") ?? "lokal"}`, 10, 60 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json({ ok: false, message: "Terlalu banyak permintaan. Coba lagi nanti." }, { status: 429 });
    }
    const data = waitlistSchema.parse(await request.json());
    const variant = await prisma.variant.findUnique({ where: { id: data.variantId } });
    if (!variant) {
      return NextResponse.json({ ok: false, message: "Produk tidak ditemukan." }, { status: 404 });
    }
    await prisma.waitlistEntry.upsert({
      where: { email_variantId: { email: data.email, variantId: data.variantId } },
      update: {},
      create: { email: data.email, variantId: data.variantId },
    });
    return ok({});
  } catch (error) {
    return errorResponse(error);
  }
}

export async function GET() {
  try {
    await requireUser();
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
