import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/current-user";
import { voucherSchema } from "@/lib/validation";

/** Buat voucher. Kode wajib unik (Bab 6 bagian AA). */
export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const data = voucherSchema.parse(await request.json());

    const existing = await prisma.voucher.findUnique({ where: { code: data.code } });
    if (existing) {
      return NextResponse.json(
        { ok: false, message: "Periksa kembali isian kamu.", fieldErrors: { code: "Kode voucher sudah dipakai." } },
        { status: 400 },
      );
    }
    if (data.endAt <= data.startAt) {
      return NextResponse.json({ ok: false, message: "Tanggal selesai harus setelah tanggal mulai." }, { status: 400 });
    }

    const voucher = await prisma.voucher.create({
      data: {
        code: data.code,
        type: data.type,
        value: data.value,
        minSpend: data.minSpend,
        quota: data.quota ?? null,
        scope: data.scope,
        startAt: data.startAt,
        endAt: data.endAt,
        isActive: data.isActive,
      },
    });
    await prisma.auditLog.create({
      data: { actorId: admin.id, action: "VOUCHER_CREATE", entity: "Voucher", entityId: voucher.id, after: { code: voucher.code } },
    });
    return ok({ voucherId: voucher.id });
  } catch (error) {
    return errorResponse(error);
  }
}

/** Aktifkan atau nonaktifkan voucher. */
export async function PATCH(request: Request) {
  try {
    const admin = await requireAdmin();
    const { voucherId, isActive } = (await request.json()) as { voucherId?: string; isActive?: boolean };
    if (!voucherId || typeof isActive !== "boolean") {
      return NextResponse.json({ ok: false, message: "voucherId dan isActive wajib ada." }, { status: 400 });
    }
    await prisma.voucher.update({ where: { id: voucherId }, data: { isActive } });
    await prisma.auditLog.create({
      data: { actorId: admin.id, action: "VOUCHER_TOGGLE", entity: "Voucher", entityId: voucherId, after: { isActive } },
    });
    return ok({});
  } catch (error) {
    return errorResponse(error);
  }
}
