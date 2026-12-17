import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/current-user";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await requireUser();
    const now = new Date();
    const vouchers = await prisma.voucher.findMany({
      where: {
        isActive: true,
        startAt: { lte: now },
        endAt: { gte: now },
        OR: [
          { scope: "PUBLIK" },
          { assignments: { some: { userId: user.id, usedAt: null } } },
        ],
      },
      include: { assignments: { where: { userId: user.id } } },
      orderBy: { endAt: "asc" },
    });

    const available = vouchers
      .filter((voucher) => voucher.quota === null || voucher.usedCount < voucher.quota)
      .filter((voucher) => voucher.scope !== "AKUN_TERTENTU" || voucher.assignments.length === 1)
      .map((voucher) => ({
        code: voucher.code,
        type: voucher.type,
        value: voucher.value,
        minSpend: voucher.minSpend,
      }));

    return NextResponse.json({ ok: true, vouchers: available });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ ok: false, message: "Masuk dulu untuk melihat voucher." }, { status: 401 });
    }
    return NextResponse.json({ ok: false, message: "Daftar voucher belum dapat dimuat." }, { status: 500 });
  }
}
