import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Clock } from "lucide-react";
import { CustomerPage } from "@/components/layout/customer-guard";
import { StatusBadge } from "@/components/ui/badges";
import { PaymentChannels } from "@/components/customer/payment-channels";
import { getActivePaymentMethods } from "@/lib/payment-methods";
import { prisma } from "@/lib/prisma";
import { formatRupiah } from "@/lib/format";
import { PAYMENT_STATUS_LABEL } from "@/lib/types";
import { requireUser } from "@/lib/current-user";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Payment",
  description: "Halaman pembayaran pesanan Dindelion Hijab.",
  robots: { index: false },
};

export default async function PaymentPage({
  params,
  searchParams,
}: {
  params: Promise<{ nomorPesanan: string }>;
  searchParams: Promise<{ paymentMethodId?: string }>;
}) {
  const { nomorPesanan } = await params;
  const query = await searchParams;
  const decoded = decodeURIComponent(nomorPesanan);
  const user = await requireUser();
  const [order, methods] = await Promise.all([
    prisma.order.findFirst({
      where: {
        orderNumber: decoded,
        ...(user.role === "ADMIN" ? {} : { userId: user.id }),
      },
      include: { payments: { orderBy: { createdAt: "desc" }, take: 1 } },
    }),
    getActivePaymentMethods(),
  ]);
  if (!order) notFound();
  if (order.fulfillment === "PICKUP") {
    redirect(`/track-order/${encodeURIComponent(order.orderNumber)}`);
  }

  const payment = order.payments[0];
  const paymentStatus = payment?.status ?? "PENDING";
  const tone =
    paymentStatus === "SETTLEMENT"
      ? "success"
      : paymentStatus === "EXPIRED" || paymentStatus === "FAILED"
        ? "error"
        : paymentStatus === "AWAITING_VERIFICATION"
          ? "brand"
          : "warning";

  return (
    <CustomerPage title="Payment" subtitle="Selesaikan pembayaran sebelum 24 jam sejak pesanan dibuat.">
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <div className="card p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-cocoa-500">Nomor Pesanan</p>
                <p className="font-heading text-2xl text-cocoa-800">{order.orderNumber}</p>
              </div>
              <StatusBadge label={PAYMENT_STATUS_LABEL[paymentStatus]} tone={tone} />
            </div>
            <p className="mt-4 flex items-center gap-2 text-sm text-cocoa-600">
              <Clock aria-hidden="true" size={16} />
              Selesaikan sebelum waktu habis agar pesanan tidak dibatalkan.
            </p>
          </div>

          <PaymentChannels
            orderNumber={order.orderNumber}
            initialPaymentMethodId={query.paymentMethodId ?? ""}
            methods={methods.filter((method) => method.type === "VIRTUAL_ACCOUNT")}
            currentStatus={paymentStatus}
          />

          <div className="card p-6">
            <h2 className="text-xl">Status Pembayaran</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-cocoa-500">Status</dt>
                <dd>{PAYMENT_STATUS_LABEL[paymentStatus]}</dd>
              </div>
              {payment?.methodLabel ? (
                <div className="flex justify-between">
                  <dt className="text-cocoa-500">Metode</dt>
                  <dd>{payment.methodLabel}</dd>
                </div>
              ) : null}
              {payment?.accountNumber ? (
                <div className="flex justify-between">
                  <dt className="text-cocoa-500">Tujuan</dt>
                  <dd>
                    {payment.accountNumber}
                    {payment.accountName ? ` a.n. ${payment.accountName}` : ""}
                  </dd>
                </div>
              ) : null}
              <div className="flex justify-between">
                <dt className="text-cocoa-500">Batas Pembayaran</dt>
                <dd>
                  {order.paymentDueAt
                    ? new Date(order.paymentDueAt).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })
                    : "24 jam sejak pesanan dibuat"}
                </dd>
              </div>
            </dl>
            <p className="mt-4 text-xs text-cocoa-500">
              Pembayaran Virtual Account diverifikasi otomatis lewat webhook
              gateway resmi. Pesanan yang kedaluwarsa menjadi dibatalkan dan
              stok dilepas.
            </p>
            <p className="mt-4 flex flex-wrap gap-4">
              <Link href={`/track-order/${encodeURIComponent(order.orderNumber)}`} className="link-underline text-sm">
                Lacak pesanan ini di Track Order
              </Link>
              <Link href={`/invoice/${encodeURIComponent(order.orderNumber)}`} className="link-underline text-sm">
                Lihat Invoice
              </Link>
            </p>
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <div className="card p-6">
            <h2 className="text-xl">Total Pembayaran</h2>
            <p className="mt-3 font-heading text-3xl text-cocoa-800">{formatRupiah(order.total)}</p>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-cocoa-500">Subtotal</dt>
                <dd>{formatRupiah(order.subtotal)}</dd>
              </div>
              {order.discount > 0 ? (
                <div className="flex justify-between">
                  <dt className="text-cocoa-500">Diskon {order.voucherCode ? `(${order.voucherCode})` : ""}</dt>
                  <dd>-{formatRupiah(order.discount)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between">
                <dt className="text-cocoa-500">Ongkir</dt>
                <dd>{formatRupiah(order.shippingFee)}</dd>
              </div>
            </dl>
            <p className="mt-3 text-xs text-cocoa-500">
              Nominal notifikasi harus sama dengan total pesanan tersimpan.
            </p>
          </div>
        </aside>
      </div>
    </CustomerPage>
  );
}
