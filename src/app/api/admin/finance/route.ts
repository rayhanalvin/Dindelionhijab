import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/current-user";
import { financeEntrySchema } from "@/lib/validation";

/** Catat modal, pemasukan manual, atau pengeluaran (Bab 6 bagian AC). */
export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const data = financeEntrySchema.parse(await request.json());

    if (data.kind === "modal") {
      const created = await prisma.capital.create({
        data: { date: data.date, amount: data.amount, note: data.note ?? null },
      });
      await prisma.auditLog.create({
        data: { actorId: admin.id, action: "CAPITAL_CREATE", entity: "Capital", entityId: created.id, after: { amount: created.amount } },
      });
      return ok({ id: created.id });
    }

    if (data.kind === "pengeluaran") {
      // Catatan pengeluaran batch yang sama ditolak sebagai duplikat (Bab 6 AC).
      if (data.batchId) {
        const dup = await prisma.expense.findFirst({ where: { batchId: data.batchId } });
        if (dup) {
          return NextResponse.json({ ok: false, message: "Pengeluaran untuk batch ini sudah dicatat." }, { status: 400 });
        }
      }
      const created = await prisma.expense.create({
        data: {
          date: data.date,
          category: data.category,
          amount: data.amount,
          note: data.note ?? null,
          batchId: data.batchId ?? null,
        },
      });
      await prisma.auditLog.create({
        data: { actorId: admin.id, action: "EXPENSE_CREATE", entity: "Expense", entityId: created.id, after: { amount: created.amount } },
      });
      return ok({ id: created.id });
    }

    return NextResponse.json({ ok: false, message: "Jenis catatan tidak dikenal." }, { status: 400 });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const admin = await requireAdmin();
    const { kind, id } = (await request.json()) as { kind?: string; id?: string };
    if (!kind || !id) {
      return NextResponse.json({ ok: false, message: "kind dan id wajib ada." }, { status: 400 });
    }
    if (kind === "modal") await prisma.capital.delete({ where: { id } });
    else if (kind === "pengeluaran") await prisma.expense.delete({ where: { id } });
    else return NextResponse.json({ ok: false, message: "Jenis tidak dikenal." }, { status: 400 });

    await prisma.auditLog.create({
      data: { actorId: admin.id, action: "FINANCE_DELETE", entity: kind, entityId: id },
    });
    return ok({});
  } catch (error) {
    return errorResponse(error);
  }
}
