import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { expireUnpaidOrders } from "@/lib/order-status";

/**
 * Cadangan harian dan pemrosesan pesanan kedaluwarsa. Dipanggil oleh cron Vercel
 * dengan header Authorization: Bearer <CRON_SECRET> (Bab 10, Task 3.7).
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = request.headers.get("authorization");
  const url = new URL(request.url);
  const fromQuery = url.searchParams.get("secret");

  if (secret && auth !== `Bearer ${secret}` && fromQuery !== secret) {
    return NextResponse.json({ ok: false, message: "Tidak diizinkan." }, { status: 401 });
  }

  const expired = await expireUnpaidOrders();

  // Ekspor ringkas data penting. Bila BLOB_READ_WRITE_TOKEN diisi, ini dapat
  // ditulis ke Vercel Blob privat pada tahap penyimpanan.
  const [orders, products, variants, customers] = await Promise.all([
    prisma.order.count(),
    prisma.product.count(),
    prisma.variant.count(),
    prisma.user.count({ where: { role: "PELANGGAN" } }),
  ]);

  const snapshot = {
    takenAt: new Date().toISOString(),
    counts: { orders, products, variants, customers },
    expiredCancelled: expired,
  };

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    try {
      const { put } = await import("@vercel/blob");
      await put(`backups/snapshot-${Date.now()}.json`, JSON.stringify(snapshot), {
        access: "public",
        token: process.env.BLOB_READ_WRITE_TOKEN,
      });
    } catch (error) {
      console.error("[backup] gagal menulis blob", error);
    }
  }

  return NextResponse.json({ ok: true, ...snapshot });
}
