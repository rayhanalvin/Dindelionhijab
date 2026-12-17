import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/current-user";
import { paymentMethodSchema } from "@/lib/validation";
import { z } from "zod";

const SUPPORTED_VA_BANKS = ["BCA", "BNI", "BRI", "MANDIRI", "PERMATA"];

function validatePaymentMethod(data: {
  type: string;
  provider: string;
  isActive: boolean;
}) {
  if (data.type === "VIRTUAL_ACCOUNT") {
    const provider = data.provider.trim().toUpperCase();
    if (!SUPPORTED_VA_BANKS.includes(provider)) {
      return "Bank Virtual Account harus BCA, BNI, BRI, Mandiri, atau Permata.";
    }
  }
  return null;
}

/**
 * Kelola metode pembayaran dan rekening tujuan (Bab 6 bagian C).
 * Admin dapat menambah, mengubah, menghapus, serta mengaktifkan atau
 * menonaktifkan metode. Perubahan langsung dipakai halaman Checkout dan
 * Pembayaran pelanggan (Bab 8: keputusan di server).
 */
export async function GET() {
  try {
    await requireAdmin();
    const methods = await prisma.paymentMethod.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    return ok({ methods });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const data = paymentMethodSchema.parse(await request.json());
    const validationMessage = validatePaymentMethod(data);
    if (validationMessage) {
      return NextResponse.json({ ok: false, message: validationMessage }, { status: 400 });
    }
    const method = await prisma.paymentMethod.create({
      data: { ...data, provider: data.provider.trim().toUpperCase() },
    });
    await prisma.auditLog.create({
      data: {
        actorId: admin.id,
        action: "PAYMENT_METHOD_CREATE",
        entity: "PaymentMethod",
        entityId: method.id,
        after: { provider: method.provider, accountNumber: method.accountNumber },
      },
    });
    return ok({ method });
  } catch (error) {
    return errorResponse(error);
  }
}

const patchSchema = z.object({
  id: z.string().min(1),
  patch: paymentMethodSchema.partial().extend({
    isActive: z.boolean().optional(),
  }),
});

export async function PATCH(request: Request) {
  try {
    const admin = await requireAdmin();
    const { id, patch } = patchSchema.parse(await request.json());
    const existing = await prisma.paymentMethod.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ ok: false, message: "Metode pembayaran tidak ditemukan." }, { status: 404 });
    }
    const merged = { ...existing, ...patch };
    const validationMessage = validatePaymentMethod({
      type: merged.type,
      provider: merged.provider,
      isActive: merged.isActive,
    });
    if (validationMessage) {
      return NextResponse.json({ ok: false, message: validationMessage }, { status: 400 });
    }
    const normalizedPatch = {
      ...patch,
      ...(typeof patch.provider === "string" ? { provider: patch.provider.trim().toUpperCase() } : {}),
    };
    const method = await prisma.paymentMethod.update({ where: { id }, data: normalizedPatch });
    await prisma.auditLog.create({
      data: {
        actorId: admin.id,
        action: "PAYMENT_METHOD_UPDATE",
        entity: "PaymentMethod",
        entityId: id,
        after: { provider: method.provider, isActive: method.isActive },
      },
    });
    return ok({ method });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const admin = await requireAdmin();
    const { id } = (await request.json()) as { id?: string };
    if (!id) {
      return NextResponse.json({ ok: false, message: "id wajib ada." }, { status: 400 });
    }
    // Menghapus metode tidak mengubah transaksi lama: Payment menyimpan
    // snapshot nomor rekening dan nama pemilik pada saat pembayaran dibuat.
    await prisma.paymentMethod.delete({ where: { id } });
    await prisma.auditLog.create({
      data: {
        actorId: admin.id,
        action: "PAYMENT_METHOD_DELETE",
        entity: "PaymentMethod",
        entityId: id,
      },
    });
    return ok({});
  } catch (error) {
    return errorResponse(error);
  }
}
