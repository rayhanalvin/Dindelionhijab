import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse, ok } from "@/lib/api";
import { requireUser } from "@/lib/current-user";
import { toBagView } from "@/lib/data";
import { notifyAdmins } from "@/lib/notify";
import { z } from "zod";

const addSchema = z.object({
  variantId: z.string().min(1),
  qty: z.number().int().min(1).max(99),
});

/** Daftar isi tas belanja milik pengguna (Bab 6 bagian N). */
export async function GET() {
  try {
    const user = await requireUser();
    const items = await prisma.bagItem.findMany({
      where: { userId: user.id },
      include: { variant: { include: { product: true } } },
      orderBy: { id: "asc" },
    });
    return NextResponse.json({ ok: true, items: items.map(toBagView) });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const { variantId, qty } = addSchema.parse(await request.json());

    const variant = await prisma.variant.findUnique({
      where: { id: variantId },
      include: { product: true },
    });
    if (!variant || variant.product.status !== "PUBLISHED") {
      return NextResponse.json({ ok: false, message: "Produk tidak tersedia." }, { status: 400 });
    }
    const available = Math.max(0, variant.stokSiap - variant.reserved);

    const existing = await prisma.bagItem.findUnique({
      where: { userId_variantId: { userId: user.id, variantId } },
    });
    const nextQty = Math.min((existing?.qty ?? 0) + qty, Math.max(1, available));

    const saved = await prisma.bagItem.upsert({
      where: { userId_variantId: { userId: user.id, variantId } },
      update: { qty: nextQty, selected: true },
      create: { userId: user.id, variantId, qty: nextQty, selected: true },
      include: { variant: { include: { product: true } } },
    });

    // Notifikasi admin: aktivitas keranjang memuat username, produk, varian,
    // jumlah, dan waktu. Keranjang BUKAN pesanan dan tidak mengurangi stok (Bab 6 N).
    await notifyAdmins({
      type: "CART",
      title: `${user.username ?? "Pelanggan"} menambahkan produk ke keranjang`,
      body: `${variant.product.name} - warna ${variant.colorName}, jumlah ${qty} - ${new Date().toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })}`,
    });

    return ok({ item: toBagView(saved) });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await requireUser();
    const body = (await request.json()) as { variantId?: string; qty?: number; selected?: boolean };
    if (!body.variantId) {
      return NextResponse.json({ ok: false, message: "variantId wajib ada." }, { status: 400 });
    }
    const data: { qty?: number; selected?: boolean } = {};
    if (typeof body.selected === "boolean") data.selected = body.selected;
    if (typeof body.qty === "number") data.qty = Math.max(1, body.qty);

    const updated = await prisma.bagItem.update({
      where: { userId_variantId: { userId: user.id, variantId: body.variantId } },
      data,
      include: { variant: { include: { product: true } } },
    });
    return ok({ item: toBagView(updated) });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await requireUser();
    const { variantId } = (await request.json()) as { variantId?: string };
    if (!variantId) {
      return NextResponse.json({ ok: false, message: "variantId wajib ada." }, { status: 400 });
    }
    await prisma.bagItem.delete({
      where: { userId_variantId: { userId: user.id, variantId } },
    });
    return ok({});
  } catch (error) {
    return errorResponse(error);
  }
}
