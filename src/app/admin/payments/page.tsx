import Link from "next/link";
import { PageHeader, Card, DataTable, EmptyRow, TableActions } from "@/components/admin/admin-ui";
import { Guide } from "@/components/admin/guide";
import { StatusBadge } from "@/components/ui/badges";
import { PaymentVerify } from "@/components/admin/payment-verify";
import { prisma } from "@/lib/prisma";
import { formatDateTime, formatRupiah } from "@/lib/format";
import { PAYMENT_STATUS_LABEL } from "@/lib/types";

export const dynamic = "force-dynamic";

function toneOf(status: string): "success" | "error" | "warning" | "brand" | "neutral" {
  if (status === "SETTLEMENT") return "success";
  if (status === "FAILED" || status === "EXPIRED") return "error";
  if (status === "AWAITING_VERIFICATION") return "brand";
  if (status === "REFUNDED") return "neutral";
  return "warning";
}

/**
 * Menu Pembayaran admin (Bab 6 bagian C dan P). Menampilkan seluruh transaksi
 * pembayaran, memverifikasi transfer manual, dan menyinkronkan status ke
 * pesanan, stok, keuangan, dan notifikasi pelanggan.
 */
export default async function AdminPaymentsPage() {
  const payments = await prisma.payment.findMany({
    include: { order: { select: { orderNumber: true, recipientName: true, total: true } } },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    take: 200,
  });

  const awaiting = payments.filter((p) => p.status === "AWAITING_VERIFICATION");

  return (
    <div>
      <PageHeader
        title="Pembayaran"
        subtitle="Verifikasi pembayaran manual dan pantau status seluruh transaksi."
      />

      <Guide title="Petunjuk verifikasi pembayaran">
        <ul>
          <li>Bukti transfer pelanggan muncul di bagian <strong>Menunggu Verifikasi</strong>.</li>
          <li>Klik <strong>Lihat Bukti</strong>, lalu <strong>Verifikasi</strong> (menandai pesanan Pembayaran Terverifikasi dan mengalokasikan stok) atau <strong>Tolak</strong>.</li>
          <li>Pembayaran gateway (Midtrans) diverifikasi otomatis lewat webhook.</li>
          <li>Metode dan rekening diatur di Settings &gt; Pengaturan Pembayaran.</li>
        </ul>
      </Guide>

      <Card title={`Menunggu Verifikasi (${awaiting.length})`} className="mb-6">
        {awaiting.length === 0 ? (
          <p className="text-sm text-cocoa-500">Tidak ada pembayaran yang menunggu verifikasi.</p>
        ) : (
          <DataTable head={["Pesanan", "Pengirim", "Metode", "Tujuan", "Total", "Dikirim", "Aksi"]}>
            {awaiting.map((p) => (
              <tr key={p.id}>
                <td className="px-3 py-2">
                  <Link
                    href={`/admin/orders`}
                    className="font-mono text-xs text-plum-700 link-underline"
                  >
                    {p.order.orderNumber}
                  </Link>
                </td>
                <td className="px-3 py-2">{p.senderName ?? "-"}</td>
                <td className="px-3 py-2">{p.methodLabel ?? "-"}</td>
                <td className="px-3 py-2 text-xs text-cocoa-600">
                  {p.accountNumber ? `${p.accountNumber} a.n. ${p.accountName}` : "-"}
                </td>
                <td className="px-3 py-2">{formatRupiah(p.grossAmount)}</td>
                <td className="px-3 py-2 text-xs text-cocoa-500">
                  {p.submittedAt ? formatDateTime(p.submittedAt.toISOString()) : "-"}
                </td>
                <td className="px-3 py-2">
                  <TableActions>
                    <PaymentVerify
                      orderNumber={p.order.orderNumber}
                      proofUrl={p.proofUrl}
                      senderName={p.senderName}
                    />
                  </TableActions>
                </td>
              </tr>
            ))}
          </DataTable>
        )}
      </Card>

      <Card title="Semua Pembayaran">
        <DataTable head={["Pesanan", "Penerima", "Provider", "Metode", "Total", "Status", "Dibuat"]}>
          {payments.length === 0 ? (
            <EmptyRow colSpan={7} label="Belum ada pembayaran." />
          ) : (
            payments.map((p) => (
              <tr key={p.id}>
                <td className="px-3 py-2 font-mono text-xs">{p.order.orderNumber}</td>
                <td className="px-3 py-2">{p.order.recipientName}</td>
                <td className="px-3 py-2">{p.provider}</td>
                <td className="px-3 py-2">{p.methodLabel ?? "-"}</td>
                <td className="px-3 py-2">{formatRupiah(p.grossAmount)}</td>
                <td className="px-3 py-2">
                  <StatusBadge label={PAYMENT_STATUS_LABEL[p.status]} tone={toneOf(p.status)} />
                </td>
                <td className="px-3 py-2 text-xs text-cocoa-500">
                  {formatDateTime(p.createdAt.toISOString())}
                </td>
              </tr>
            ))
          )}
        </DataTable>
      </Card>
    </div>
  );
}
