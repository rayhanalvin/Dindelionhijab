import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Package } from "lucide-react";
import { CustomerPage } from "@/components/layout/customer-guard";
import { StatusBadge } from "@/components/ui/badges";
import { OrderTimeline } from "@/components/customer/order-timeline";
import { requireUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { toOrderView } from "@/lib/data";
import { formatDateTime, formatRupiah } from "@/lib/format";
import { CHANNEL_LABEL, ORDER_STATUS_LABEL } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Detail Track Order",
  robots: { index: false },
};

export default async function TrackOrderDetailPage({
  params,
}: {
  params: Promise<{ nomorPesanan: string }>;
}) {
  const user = await requireUser();
  const { nomorPesanan } = await params;
  const decoded = decodeURIComponent(nomorPesanan);

  const order = await prisma.order.findFirst({
    where: {
      orderNumber: decoded,
      ...(user.role === "ADMIN" ? {} : { userId: user.id }),
    },
    include: {
      items: true,
      shipment: true,
      returns: true,
      events: { orderBy: { createdAt: "asc" } },
    },
  });
  if (!order) notFound();

  const view = toOrderView(order);
  const resiHistory = order.shipment?.lastTracking
    ? (order.shipment.lastTracking as { time: string; description: string }[])
    : undefined;
  const fullView = { ...view, resiHistory };

  return (
    <CustomerPage title="Detail Track Order">
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <div className="card p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs text-cocoa-500">Nomor Pesanan</p>
                <p className="font-heading text-2xl text-cocoa-800">{order.orderNumber}</p>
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
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-cocoa-500">Kanal</dt>
                <dd>{CHANNEL_LABEL[order.channel]}</dd>
              </div>
              <div>
                <dt className="text-cocoa-500">Dibuat</dt>
                <dd>{formatDateTime(order.createdAt.toISOString())}</dd>
              </div>
              <div>
                <dt className="text-cocoa-500">Ekspedisi</dt>
                <dd>{order.shipment ? `${order.shipment.courier} ${order.shipment.service}` : "Belum dipilih"}</dd>
              </div>
              <div>
                <dt className="text-cocoa-500">Nomor Resi</dt>
                <dd>{order.shipment?.resi ?? "Belum ada resi"}</dd>
              </div>
            </dl>
            {order.shipment?.trackingStatus ? (
              <p className="mt-4 flex items-center gap-2 rounded-[8px] border border-plum-100 bg-plum-50 px-3 py-2 text-sm text-cocoa-600">
                <Package aria-hidden="true" size={16} />
                {order.shipment.trackingStatus}
              </p>
            ) : null}
          </div>

          <div className="card p-6">
            <h2 className="text-xl">Timeline Status</h2>
            <div className="mt-4">
              <OrderTimeline order={fullView} />
            </div>
          </div>
        </div>

        <aside className="space-y-6">
          <div className="card p-6">
            <h2 className="text-lg">Rincian Pesanan</h2>
            <ul className="mt-3 space-y-3">
              {view.items.map((item) => (
                <li key={item.id} className="flex justify-between gap-3 text-sm">
                  <span className="text-cocoa-600">
                    {item.productName}
                    <span className="block text-xs text-cocoa-500">
                      {item.colorName} x {item.qty}
                    </span>
                  </span>
                  <span>{formatRupiah(item.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-4 space-y-2 border-t border-plum-100 pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-cocoa-500">Subtotal</dt>
                <dd>{formatRupiah(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-cocoa-500">Diskon</dt>
                <dd>-{formatRupiah(order.discount)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-cocoa-500">Ongkir</dt>
                <dd>{formatRupiah(order.shippingFee)}</dd>
              </div>
              <div className="flex justify-between border-t border-plum-100 pt-2 font-medium">
                <dt>Total</dt>
                <dd>{formatRupiah(order.total)}</dd>
              </div>
            </dl>
            {order.status === "PENDING_PAYMENT" ? (
              <Link href={`/payment/${encodeURIComponent(order.orderNumber)}`} className="btn btn-primary mt-5 w-full">
                Bayar Sekarang
              </Link>
            ) : null}
            <Link href={`/invoice/${encodeURIComponent(order.orderNumber)}`} className="btn btn-secondary mt-3 w-full">
              Lihat Invoice
            </Link>
            {order.status === "DELIVERED" || order.status === "COMPLETED" ? (
              <Link href="/akun/return-refund" className="btn btn-secondary mt-3 w-full">
                Ajukan Retur
              </Link>
            ) : null}
          </div>

          <div className="card p-6">
            <h2 className="text-lg">Alamat Penerima</h2>
            <p className="mt-2 text-sm text-cocoa-600">
              {order.recipientName}
              <br />
              WhatsApp {order.whatsapp}
              <br />
              {order.fullAddress}
              <br />
              {order.city}, {order.province} {order.postalCode}
            </p>
          </div>
        </aside>
      </div>
    </CustomerPage>
  );
}
