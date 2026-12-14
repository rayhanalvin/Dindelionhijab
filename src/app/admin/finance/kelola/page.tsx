import { PageHeader, Card, DataTable, EmptyRow, KpiCard } from "@/components/admin/admin-ui";
import { Guide } from "@/components/admin/guide";
import { Tabs } from "@/components/ui/tabs";
import { StatusBadge } from "@/components/ui/badges";
import { FinanceEntryForm } from "@/components/admin/finance-entry-form";
import { HppCalculator, PricingCalculator } from "@/components/admin/finance-calculators";
import { adminFinance } from "@/lib/admin-queries";
import { financeSummary } from "@/lib/finance-reports";
import { prisma } from "@/lib/prisma";
import { formatDateShort, formatDateTime, formatRupiah } from "@/lib/format";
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
 * Kelola Keuangan: Pemasukan, Pengeluaran, Transaksi Pembayaran, HPP Calculator,
 * Pricing Calculator, dan Break Even Point dalam satu halaman bertab (Bab 7).
 */
export default async function FinanceManagePage() {
  const [{ entries }, summary, payments] = await Promise.all([
    adminFinance(),
    financeSummary(),
    prisma.payment.findMany({
      include: { order: { select: { orderNumber: true } } },
      orderBy: { createdAt: "desc" },
      take: 200,
    }),
  ]);

  const modalEntries = entries.filter((e) => e.kind === "modal");
  const income = entries.filter((e) => e.kind === "pemasukan");
  const expenses = entries.filter((e) => e.kind === "pengeluaran");
  const totalIncome = income.reduce((s, e) => s + e.amount, 0);
  const totalExpense = expenses.reduce((s, e) => s + e.amount, 0);
  const settlement = payments.filter((p) => p.status === "SETTLEMENT");
  const totalMasuk = settlement.reduce((s, p) => s + p.grossAmount, 0);

  const fixedCost = summary.pengeluaran;
  const cmRatio = summary.omzet > 0 ? summary.labaKotor / summary.omzet : 0;
  const bepRupiah = cmRatio > 0 ? Math.round(fixedCost / cmRatio) : 0;
  const avgPrice = summary.totalUnitTerjual > 0 ? Math.round(summary.omzet / summary.totalUnitTerjual) : 0;
  const bepUnit = avgPrice > 0 ? Math.ceil(bepRupiah / avgPrice) : 0;

  const modalTab = (
    <div>
      <div className="mb-4 flex justify-end"><FinanceEntryForm /></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <KpiCard label="Total Modal Usaha" value={formatRupiah(summary.modalUsaha)} />
        <KpiCard label="Modal Persediaan (terpisah)" value={formatRupiah(summary.modalPersediaan)} />
      </div>
      <Card title="Riwayat Modal Usaha" className="mt-6">
        <DataTable head={["Tanggal", "Kategori", "Jumlah", "Catatan"]}>
          {modalEntries.length === 0 ? (
            <EmptyRow colSpan={4} label="Belum ada catatan modal usaha." />
          ) : (
            modalEntries.map((e) => (
              <tr key={e.id}>
                <td className="px-3 py-3 text-xs text-cocoa-500">{formatDateShort(e.date)}</td>
                <td className="px-3 py-3">{e.category}</td>
                <td className="px-3 py-3">{formatRupiah(e.amount)}</td>
                <td className="px-3 py-3 text-xs text-cocoa-500">{e.note}</td>
              </tr>
            ))
          )}
        </DataTable>
      </Card>
    </div>
  );

  const incomeTab = (
    <div>
      <div className="mb-4 flex justify-end"><FinanceEntryForm /></div>
      <KpiCard label="Total Pemasukan" value={formatRupiah(totalIncome)} />
      <Card title="Rincian Pemasukan" className="mt-6">
        <DataTable head={["Tanggal", "Kategori", "Jumlah", "Catatan"]}>
          {income.length === 0 ? (
            <EmptyRow colSpan={4} label="Belum ada pemasukan." />
          ) : (
            income.map((e) => (
              <tr key={e.id}>
                <td className="px-3 py-3 text-xs text-cocoa-500">{formatDateShort(e.date)}</td>
                <td className="px-3 py-3">{e.category}</td>
                <td className="px-3 py-3">{formatRupiah(e.amount)}</td>
                <td className="px-3 py-3 text-xs text-cocoa-500">{e.note}</td>
              </tr>
            ))
          )}
        </DataTable>
      </Card>
    </div>
  );

  const expenseTab = (
    <div>
      <div className="mb-4 flex justify-end"><FinanceEntryForm /></div>
      <KpiCard label="Total Pengeluaran" value={formatRupiah(totalExpense)} />
      <Card title="Rincian Pengeluaran" className="mt-6">
        <DataTable head={["Tanggal", "Kategori", "Jumlah", "Catatan"]}>
          {expenses.length === 0 ? (
            <EmptyRow colSpan={4} label="Belum ada pengeluaran." />
          ) : (
            expenses.map((e) => (
              <tr key={e.id}>
                <td className="px-3 py-3 text-xs text-cocoa-500">{formatDateShort(e.date)}</td>
                <td className="px-3 py-3">{e.category}</td>
                <td className="px-3 py-3">{formatRupiah(e.amount)}</td>
                <td className="px-3 py-3 text-xs text-cocoa-500">{e.note}</td>
              </tr>
            ))
          )}
        </DataTable>
      </Card>
    </div>
  );

  const paymentTab = (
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
  );

  const bepTab = (
    <div>
      <div className="grid gap-4 sm:grid-cols-2">
        <KpiCard label="BEP (Rupiah)" value={formatRupiah(bepRupiah)} />
        <KpiCard label="BEP (Unit)" value={`${bepUnit} unit`} />
      </div>
      <Card title="Rincian Perhitungan" className="mt-6">
        <DataTable head={["Keterangan", "Nilai"]}>
          {[
            ["Biaya tetap (pengeluaran)", formatRupiah(fixedCost)],
            ["Rasio margin kontribusi", `${Math.round(cmRatio * 100)}%`],
            ["Harga jual rata-rata per unit", formatRupiah(avgPrice)],
            ["Break Even Point (Rp)", formatRupiah(bepRupiah)],
            ["Break Even Point (unit)", `${bepUnit} unit`],
          ].map(([k, v]) => (
            <tr key={k}>
              <td className="px-3 py-3">{k}</td>
              <td className="px-3 py-3">{v}</td>
            </tr>
          ))}
        </DataTable>
      </Card>
    </div>
  );

  return (
    <div>
      <PageHeader
        title="Kelola Keuangan"
        subtitle="Modal usaha, pemasukan, pengeluaran, pembayaran, dan kalkulator keuangan."
      />
      <Guide title="Petunjuk Kelola Keuangan">
        <ul>
          <li>Pemasukan dari pesanan lunas dicatat otomatis; cantumkan pengeluaran operasional secara manual.</li>
          <li>Pengeluaran untuk pembelian barang masuk lebih tepat dicatat di Products &gt; Modal Persediaan Awal.</li>
          <li>HPP Calculator dan Pricing Calculator membantu menetapkan harga jual dari biaya produksi.</li>
        </ul>
      </Guide>
      <Tabs
        items={[
          { id: "modal", label: "Modal Usaha", content: modalTab },
          { id: "pemasukan", label: "Pemasukan", content: incomeTab },
          { id: "pengeluaran", label: "Pengeluaran", content: expenseTab },
          { id: "pembayaran", label: "Transaksi Pembayaran", content: paymentTab },
          { id: "hpp", label: "HPP Calculator", content: <HppCalculator /> },
          { id: "pricing", label: "Pricing Calculator", content: <PricingCalculator /> },
          { id: "bep", label: "Break Even Point", content: bepTab },
        ]}
      />
    </div>
  );
}
