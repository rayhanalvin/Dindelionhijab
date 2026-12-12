import { PageHeader, Card, DataTable, EmptyRow } from "@/components/admin/admin-ui";
import { Guide } from "@/components/admin/guide";
import { StatusBadge } from "@/components/ui/badges";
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

export default async function FinancePaymentsPage() {
  const payments = await prisma.payment.findMany({
    include: { order: { select: { orderNumber: true } } },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  const settlement = payments.filter((p) => p.status === "SETTLEMENT");
  const totalMasuk = settlement.reduce((s, p) => s + p.grossAmount, 0);

  return (
    <div>
      <PageHeader title="Transaksi Pembayaran" subtitle="Seluruh transaksi pembayaran yang tersinkron dengan pesanan." />
      <Guide title="Petunjuk Transaksi Pembayaran">
        <ul>
          <li>Hanya pembayaran berstatus <strong>Berhasil</strong> yang dihitung sebagai pemasukan kas.</li>
          <li>Pembayaran Menunggu Verifikasi diverifikasi di menu Pembayaran.</li>
          <li>Transaksi ini otomatis tersinkron dengan Orders, persediaan, dan laporan.</li>
        </ul>
      </Guide>
      <Card>
        <p className="mb-4 text-sm text-cocoa-600">
          Total pembayaran berhasil: <strong>{formatRupiah(totalMasuk)}</strong> dari {settlement.length} transaksi.
        </p>
        <DataTable head={["Pesanan", "Provider", "Metode", "Total", "Status", "Tanggal"]}>
          {payments.length === 0 ? (
            <EmptyRow colSpan={6} label="Belum ada transaksi pembayaran." />
          ) : (
            payments.map((p) => (
              <tr key={p.id}>
                <td className="px-3 py-3 font-mono text-xs">{p.order.orderNumber}</td>
                <td className="px-3 py-3">{p.provider}</td>
                <td className="px-3 py-3">{p.methodLabel ?? "-"}</td>
                <td className="px-3 py-3">{formatRupiah(p.grossAmount)}</td>
                <td className="px-3 py-3">
                  <StatusBadge label={PAYMENT_STATUS_LABEL[p.status]} tone={toneOf(p.status)} />
                </td>
                <td className="px-3 py-3 text-xs text-cocoa-500">{formatDateTime(p.createdAt.toISOString())}</td>
              </tr>
            ))
          )}
        </DataTable>
      </Card>
    </div>
  );
}
