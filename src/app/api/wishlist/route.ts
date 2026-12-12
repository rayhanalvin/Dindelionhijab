import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse, ok } from "@/lib/api";
import { requireUser } from "@/lib/current-user";

/** Wishlist milik pengguna (Bab 6 bagian S). */
export async function GET() {
  try {
    const user = await requireUser();
    const items = await prisma.wishlistItem.findMany({
      where: { userId: user.id },
      include: { product: { include: { variants: true, media: true } } },
      orderBy: { id: "desc" },
    });
    return NextResponse.json({ ok: true, items: items.map((i) => i.product) });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const { productId } = (await request.json()) as { productId?: string };
    if (!productId) {
      return NextResponse.json({ ok: false, message: "productId wajib ada." }, { status: 400 });
    }
    const existing = await prisma.wishlistItem.findUnique({
      where: { userId_productId: { userId: user.id, productId } },
    });
    if (existing) {
      await prisma.wishlistItem.delete({ where: { id: existing.id } });
      return ok({ added: false });
    }
    await prisma.wishlistItem.create({ data: { userId: user.id, productId } });
    return ok({ added: true });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await requireUser();
    const { productId } = (await request.json()) as { productId?: string };
    if (!productId) {
      return NextResponse.json({ ok: false, message: "productId wajib ada." }, { status: 400 });
    }
    await prisma.wishlistItem.delete({
      where: { userId_productId: { userId: user.id, productId } },
    });
    return ok({});
  } catch (error) {
    return errorResponse(error);
  }
}
