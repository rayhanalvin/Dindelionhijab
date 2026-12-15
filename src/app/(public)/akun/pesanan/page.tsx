import Link from "next/link";
import { StatusBadge } from "@/components/ui/badges";
import { requireUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { formatDateShort, formatRupiah } from "@/lib/format";
import { CHANNEL_LABEL, ORDER_STATUS_LABEL } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function MyOrdersPage() {
  const user = await requireUser();
  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-4">
      <div className="card p-6">
        <h2 className="text-xl">My Orders</h2>
        <p className="mt-1 text-sm text-cocoa-600">
          Daftar pesananmu dari website, aplikasi, dan kanal manual.
        </p>
      </div>
      {orders.length === 0 ? (
        <div className="card px-6 py-12 text-center">
          <h3>Belum ada pesanan</h3>
          <Link href="/explore" className="btn btn-primary mt-4">
            Lihat Koleksi
          </Link>
        </div>
      ) : (
        <ul className="space-y-4">
          {orders.map((order) => (
            <li key={order.id} className="card p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-sm text-cocoa-800">{order.orderNumber}</p>
                  <p className="text-xs text-cocoa-500">
                    {formatDateShort(order.createdAt.toISOString())} - {CHANNEL_LABEL[order.channel]}
                  </p>
                </div>
                <StatusBadge
                  label={ORDER_STATUS_LABEL[order.status]}
                  tone={
                    order.status === "CANCELLED" || order.status === "REFUNDED"
                      ? "error"
                      : order.status === "COMPLETED"
                        ? "success"
                        : "brand"
                  }
                />
              </div>
              <ul className="mt-3 space-y-1 text-sm text-cocoa-600">
                {order.items.map((item) => (
                  <li key={item.id}>
                    {item.productName} ({item.colorName}) x {item.qty}
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm font-medium">{formatRupiah(order.total)}</p>
                <div className="flex gap-2">
                  <Link href={`/track-order/${encodeURIComponent(order.orderNumber)}`} className="btn btn-secondary">
                    Lacak
                  </Link>
                  <Link href={`/invoice/${encodeURIComponent(order.orderNumber)}`} className="btn btn-secondary">
                    Invoice
                  </Link>
                  {order.status === "PENDING_PAYMENT" ? (
                    <Link href={`/payment/${encodeURIComponent(order.orderNumber)}`} className="btn btn-primary">
                      Bayar
                    </Link>
                  ) : null}
                  {order.status === "COMPLETED" ? (
                    <Link href="/akun/ulasan" className="btn btn-secondary">
                      Tulis Ulasan
                    </Link>
                  ) : null}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
