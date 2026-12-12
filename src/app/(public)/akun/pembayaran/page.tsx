import Link from "next/link";
import { Wallet, Clock, CreditCard, Landmark, ArrowRight } from "lucide-react";
import { StatusBadge } from "@/components/ui/badges";
import { requireUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { formatDateShort, formatDateTime, formatRupiah } from "@/lib/format";
import { PAYMENT_STATUS_LABEL } from "@/lib/types";

export const dynamic = "force-dynamic";

const ACTIVE_PAYMENT_STATUS = ["PENDING", "AWAITING_VERIFICATION"];

function toneOf(status: string): "success" | "error" | "warning" | "brand" | "neutral" {
  if (status === "SETTLEMENT") return "success";
  if (status === "FAILED" || status === "EXPIRED") return "error";
  if (status === "AWAITING_VERIFICATION") return "brand";
  if (status === "REFUNDED") return "neutral";
  return "warning";
}

/**
 * Menu Pembayaran pelanggan (Bab 6 bagian C dan P). Menampilkan transaksi yang
 * belum selesai dan riwayat pembayaran, sehingga pelanggan tetap dapat menemukan
 * dan melanjutkan pembayaran setelah keluar dari halaman pembayaran, logout,
 * atau login kembali.
 */
export default async function MyPaymentsPage() {
  const user = await requireUser();
  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    include: {
      items: true,
      payments: { orderBy: { createdAt: "desc" }, take: 1 },
    },
    orderBy: { createdAt: "desc" },
  });

  const outstanding = orders.filter(
    (o) =>
      o.status === "PENDING_PAYMENT" &&
      (!o.payments[0] || ACTIVE_PAYMENT_STATUS.includes(o.payments[0].status)),
  );
  const history = orders.filter((o) => !outstanding.includes(o));

  return (
    <div className="space-y-6">
      <div className="card p-6">
        <h2 className="text-xl">Pembayaran</h2>
        <p className="mt-1 text-sm text-cocoa-600">
          Selesaikan pembayaran yang belum lunas dan pantau riwayat pembayaranmu.
        </p>
      </div>

      <section className="space-y-4">
        <h3 className="text-lg text-cocoa-800">Belum Selesai</h3>
        {outstanding.length === 0 ? (
          <div className="card px-6 py-10 text-center">
            <Wallet aria-hidden="true" size={28} className="mx-auto text-plum-400" />
            <p className="mt-3 text-sm text-cocoa-600">Tidak ada pembayaran yang tertunda.</p>
          </div>
        ) : (
          <ul className="space-y-4">
            {outstanding.map((order) => {
              const payment = order.payments[0];
              const status = payment?.status ?? "PENDING";
              return (
                <li key={order.id} className="card p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-sm text-cocoa-800">{order.orderNumber}</p>
                      <p className="text-xs text-cocoa-500">
                        Dibuat {formatDateShort(order.createdAt.toISOString())}
                      </p>
                    </div>
                    <StatusBadge label={PAYMENT_STATUS_LABEL[status]} tone={toneOf(status)} />
                  </div>

                  <ul className="mt-3 space-y-1 text-sm text-cocoa-600">
                    {order.items.map((item) => (
                      <li key={item.id}>
                        {item.productName} ({item.colorName}) x {item.qty}
                      </li>
                    ))}
                  </ul>

                  <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                    <div className="flex items-center gap-2">
                      <span className="text-cocoa-500">Total tagihan</span>
                      <span className="font-medium">{formatRupiah(order.total)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CreditCard aria-hidden="true" size={14} className="text-plum-500" />
                      <span className="text-cocoa-500">Metode</span>
                      <span>{payment?.methodLabel ?? "Belum dipilih"}</span>
                    </div>
                    {payment?.accountNumber ? (
                      <div className="flex items-center gap-2">
                        <Landmark aria-hidden="true" size={14} className="text-plum-500" />
                        <span className="text-cocoa-500">Tujuan</span>
                        <span>
                          {payment.accountNumber}
                          {payment.accountName ? ` a.n. ${payment.accountName}` : ""}
                        </span>
                      </div>
                    ) : null}
                    {order.paymentDueAt ? (
                      <div className="flex items-center gap-2">
                        <Clock aria-hidden="true" size={14} className="text-plum-500" />
                        <span className="text-cocoa-500">Batas bayar</span>
                        <span>{formatDateTime(order.paymentDueAt.toISOString())}</span>
                      </div>
                    ) : null}
                  </dl>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link
                      href={`/payment/${encodeURIComponent(order.orderNumber)}`}
                      className="btn btn-primary"
                    >
                      Lanjutkan Pembayaran
                      <ArrowRight aria-hidden="true" size={16} />
                    </Link>
                    <Link
                      href={`/track-order/${encodeURIComponent(order.orderNumber)}`}
                      className="btn btn-secondary"
                    >
                      Lacak Pesanan
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="space-y-4">
        <h3 className="text-lg text-cocoa-800">Riwayat Pembayaran</h3>
        {history.length === 0 ? (
          <div className="card px-6 py-10 text-center text-sm text-cocoa-600">
            Belum ada riwayat pembayaran.
          </div>
        ) : (
          <ul className="space-y-3">
            {history.map((order) => {
              const payment = order.payments[0];
              const status = payment?.status ?? "PENDING";
              return (
                <li key={order.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
                  <div>
                    <p className="font-mono text-sm text-cocoa-800">{order.orderNumber}</p>
                    <p className="text-xs text-cocoa-500">
                      {formatDateShort(order.createdAt.toISOString())} - {formatRupiah(order.total)}
                      {payment?.methodLabel ? ` - ${payment.methodLabel}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge label={PAYMENT_STATUS_LABEL[status]} tone={toneOf(status)} />
                    <Link
                      href={`/track-order/${encodeURIComponent(order.orderNumber)}`}
                      className="btn btn-secondary"
                    >
                      Detail
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
