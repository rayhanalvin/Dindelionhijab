import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";
import { errorResponse } from "@/lib/api";
import { requireUser } from "@/lib/current-user";
import { loadStoreSetting } from "@/lib/data";
import { orderIsPaid } from "@/lib/order-status";
import { renderInvoicePdf } from "@/lib/invoice-pdf";

/** Data URL logo toko untuk kop invoice; dibaca sekali lalu di-cache. */
let logoCache: string | null | undefined;
async function logoSrc(): Promise<string | null> {
  if (logoCache !== undefined) return logoCache;
  try {
    const buffer = await readFile(path.join(process.cwd(), "public", "logo.png"));
    logoCache = `data:image/png;base64,${buffer.toString("base64")}`;
  } catch {
    logoCache = null;
  }
  return logoCache;
}

/** Unduh PDF invoice. Pelanggan hanya dapat mengunduh invoice miliknya sendiri. */
export async function GET(
  request: Request,
  context: { params: Promise<{ nomorPesanan: string }> },
) {
  try {
    const user = await requireUser();
    const { nomorPesanan } = await context.params;
    const decoded = decodeURIComponent(nomorPesanan);

    const order = await prisma.order.findFirst({
      where: {
        orderNumber: decoded,
        ...(user.role === "ADMIN" ? {} : { userId: user.id }),
      },
      include: {
        items: true,
        shipment: true,
        payments: { orderBy: { createdAt: "desc" }, take: 1 },
        user: { select: { username: true, email: true, name: true } },
      },
    });
    if (!order) {
      return NextResponse.json({ ok: false, message: "Pesanan tidak ditemukan." }, { status: 404 });
    }

    const store = await loadStoreSetting();
    const pdf = await renderInvoicePdf({
      invoiceNumber: `INV-${order.orderNumber}`,
      orderNumber: order.orderNumber,
      createdAt: order.createdAt.toISOString(),
      paidAt: order.paidAt?.toISOString() ?? null,
      customerName: order.recipientName,
      customerEmail: order.user?.email ?? "",
      customerPhone: order.whatsapp,
      address: `${order.fullAddress}, ${order.city}, ${order.province} ${order.postalCode}`,
      logoSrc: await logoSrc(),
      store: {
        name: store?.name ?? "Dindelion Hijab",
        address: store?.address ?? "",
        whatsapp: store?.whatsapp ?? "",
        email: store?.email ?? "",
      },
      items: order.items.map((item) => ({
        name: item.productName,
        colorName: item.colorName,
        sku: item.sku,
        qty: item.qty,
        unitPrice: item.unitPrice,
        lineTotal: item.lineTotal,
      })),
      subtotal: order.subtotal,
      discount: order.discount,
      voucherCode: order.voucherCode,
      shippingFee: order.shippingFee,
      total: order.total,
      paymentMethod: order.payments[0]?.methodLabel ?? order.payments[0]?.method ?? "Virtual Account",
      paymentStatus: orderIsPaid({ status: order.status, paymentStatus: order.payments[0]?.status ?? null })
        ? "SETTLEMENT"
        : (order.payments[0]?.status ?? "PENDING"),
      shipment: order.shipment
        ? { courier: order.shipment.courier, service: order.shipment.service, resi: order.shipment.resi }
        : null,
      fulfillment: order.fulfillment,
    });

    return new NextResponse(new Uint8Array(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="invoice-${order.orderNumber}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
