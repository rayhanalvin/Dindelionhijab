import type { Metadata } from "next";
import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import { CustomerPage } from "@/components/layout/customer-guard";
import { StatusBadge } from "@/components/ui/badges";
import { InvoiceActions } from "@/components/customer/invoice-actions";
import { getCurrentUser, requireUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { loadStoreSetting } from "@/lib/data";
import { orderIsPaid } from "@/lib/order-status";
import { formatDateLong, formatRupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Invoice",
  robots: { index: false },
};

/** Invoice digital: tampil, unduh PDF, dan cetak (Bab 6 bagian P, Bab 7). */
export default async function InvoicePage({
  params,
}: {
  params: Promise<{ nomorPesanan: string }>;
}) {
  const sessionUser = await getCurrentUser();
  if (!sessionUser) redirect("/login");
  const user = await requireUser();
  const { nomorPesanan } = await params;
  const decoded = decodeURIComponent(nomorPesanan);

  const [order, store] = await Promise.all([
    prisma.order.findFirst({
      where: {
        orderNumber: decoded,
        ...(user.role === "ADMIN" ? {} : { userId: user.id }),
      },
      include: {
        items: true,
        shipment: true,
        payments: { orderBy: { createdAt: "desc" }, take: 1 },
      },
    }),
    loadStoreSetting(),
  ]);
  if (!order) notFound();

  const payment = order.payments[0];
  const paid = orderIsPaid({ status: order.status, paymentStatus: payment?.status ?? null });
  const invoiceNumber = `INV-${order.orderNumber}`;

  return (
    <CustomerPage title="Invoice" subtitle="Bukti pembayaran resmi pesananmu.">
      <div className="mx-auto max-w-3xl">
        <div className="card p-6 print:shadow-none">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-plum-100 pb-4">
            <div className="flex items-center gap-3">
              <Image
                src="/logo.png"
                alt={`Logo ${store?.name ?? "Dindelion Hijab"}`}
                width={56}
                height={56}
                className="h-14 w-14 rounded-full object-cover"
              />
              <div>
                <p className="font-heading text-xl text-cocoa-800">{store?.name ?? "Dindelion Hijab"}</p>
                <p className="text-xs text-cocoa-500">Pashmina Viscose Modal</p>
                {store?.address ? <p className="max-w-xs text-xs text-cocoa-500">{store.address}</p> : null}
              </div>
            </div>
            <div className="text-right">
              <p className="font-heading text-2xl text-plum-600">INVOICE</p>
              <p className="text-xs text-cocoa-500">{invoiceNumber}</p>
              <p className="text-xs text-cocoa-500">No. Pesanan: {order.orderNumber}</p>
              <p className="text-xs text-cocoa-500">{formatDateLong(order.createdAt.toISOString())}</p>
            </div>
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div>
              <p className="text-xs tracking-wide text-cocoa-500 uppercase">Ditagihkan kepada</p>
              <p className="mt-1 text-sm text-cocoa-800">{order.recipientName}</p>
              <p className="text-sm text-cocoa-600">{order.whatsapp}</p>
              <p className="text-sm text-cocoa-600">
                {order.fullAddress}, {order.city}, {order.province} {order.postalCode}
              </p>
            </div>
            <div>
              <p className="text-xs tracking-wide text-cocoa-500 uppercase">Status pembayaran</p>
              <p className="mt-1 text-sm text-cocoa-600">
                Metode: {payment?.methodLabel ?? payment?.method ?? "Virtual Account"}
              </p>
              <p className="mt-1">
                <StatusBadge label={paid ? "LUNAS" : "BELUM LUNAS"} tone={paid ? "success" : "warning"} />
              </p>
              {order.fulfillment === "PICKUP" ? (
                <p className="mt-2 text-sm text-cocoa-600">Pengiriman: Ambil di Toko</p>
              ) : order.shipment ? (
                <p className="mt-2 text-sm text-cocoa-600">
                  Pengiriman: {order.shipment.courier} {order.shipment.service}
                  {order.shipment.resi ? ` (${order.shipment.resi})` : ""}
                </p>
              ) : null}
            </div>
          </div>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-plum-100 text-left">
                  <th className="px-3 py-2 font-medium text-cocoa-500">Produk</th>
                  <th className="px-3 py-2 text-center font-medium text-cocoa-500">Jumlah</th>
                  <th className="px-3 py-2 text-right font-medium text-cocoa-500">Harga</th>
                  <th className="px-3 py-2 text-right font-medium text-cocoa-500">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-plum-100">
                {order.items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-3 py-3">
                      {item.productName}
                      <span className="block text-xs text-cocoa-500">
                        {item.colorName} - {item.sku}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-center">{item.qty}</td>
                    <td className="px-3 py-3 text-right">{formatRupiah(item.unitPrice)}</td>
                    <td className="px-3 py-3 text-right">{formatRupiah(item.lineTotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <dl className="mt-5 ml-auto max-w-xs space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-cocoa-500">Subtotal</dt>
              <dd>{formatRupiah(order.subtotal)}</dd>
            </div>
            {order.discount > 0 ? (
              <div className="flex justify-between">
                <dt className="text-cocoa-500">Diskon{order.voucherCode ? ` (${order.voucherCode})` : ""}</dt>
                <dd>-{formatRupiah(order.discount)}</dd>
              </div>
            ) : null}
            <div className="flex justify-between">
              <dt className="text-cocoa-500">Ongkir</dt>
              <dd>{formatRupiah(order.shippingFee)}</dd>
            </div>
            <div className="flex justify-between border-t border-plum-100 pt-2 font-medium">
              <dt>Total</dt>
              <dd className="font-heading text-lg text-plum-600">{formatRupiah(order.total)}</dd>
            </div>
          </dl>

          <p className="mt-5 text-xs text-cocoa-500">
            Tanda LUNAS hanya muncul setelah pembayaran berhasil terverifikasi otomatis
            oleh payment gateway. Invoice ini dibuat otomatis oleh sistem.
          </p>

          <div className="mt-5 no-print">
            <InvoiceActions orderNumber={order.orderNumber} />
          </div>
        </div>
      </div>
    </CustomerPage>
  );
}
