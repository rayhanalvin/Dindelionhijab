import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/api";
import { requireUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";

/** Cek keberadaan pesanan milik pengguna (Bab 6 bagian Q). */
export async function GET(request: Request) {
  try {
    const user = await requireUser();
    const url = new URL(request.url);
    const nomor = (url.searchParams.get("nomor") ?? "").toUpperCase();
    if (!nomor) {
      return NextResponse.json({ ok: false, message: "Nomor pesanan wajib diisi." }, { status: 400 });
    }
    const order = await prisma.order.findFirst({
      where: {
        orderNumber: nomor,
        OR: [{ userId: user.id }, user.role === "ADMIN" ? {} : { userId: user.id }],
      },
      select: { id: true },
    });
    return NextResponse.json({ ok: true, found: Boolean(order) });
  } catch (error) {
    return errorResponse(error);
  }
}
