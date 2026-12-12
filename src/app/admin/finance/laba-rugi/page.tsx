import { PageHeader, Card, DataTable, EmptyRow, KpiCard } from "@/components/admin/admin-ui";
import { Guide } from "@/components/admin/guide";
import { financeSummary } from "@/lib/finance-reports";
import { formatDateShort, formatRupiah } from "@/lib/format";
import { adminFinance } from "@/lib/admin-queries";

export const dynamic = "force-dynamic";

export default async function FinanceProfitLossPage() {
  const [summary, { entries }] = await Promise.all([financeSummary(), adminFinance()]);

  const rows = [
    { label: "Omzet (pendapatan penjualan)", value: summary.omzet, kind: "masuk" },
    { label: "HPP (harga pokok penjualan)", value: -summary.hpp, kind: "keluar" },
    { label: "Laba Kotor", value: summary.labaKotor, kind: "subtotal" },
    ...entries
      .filter((e) => e.kind === "pengeluaran")
      .map((e) => ({ label: `Pengeluaran - ${e.category} (${formatDateShort(e.date)})`, value: -e.amount, kind: "keluar" })),
    { label: "Laba Bersih", value: summary.labaBersih, kind: "total" },
  ];

  return (
    <div>
      <PageHeader title="Laba Rugi" subtitle="Laporan laba rugi dari data transaksi aktual." />
      <Guide title="Petunjuk Laba Rugi">
        <ul>
          <li>Omzet dari pesanan lunas; HPP dihitung dari harga pokok per unit.</li>
          <li>Pengeluaran operasional mengurangi laba bersih.</li>
          <li>Angka dihitung otomatis dari pesanan dan catatan keuangan, tidak diisi manual.</li>
        </ul>
      </Guide>
      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard label="Laba Kotor" value={formatRupiah(summary.labaKotor)} />
        <KpiCard label="Laba Bersih" value={formatRupiah(summary.labaBersih)} />
        <KpiCard label="Margin" value={`${summary.margin}%`} />
      </div>
      <Card title="Rincian Laba Rugi" className="mt-6">
        <DataTable head={["Keterangan", "Jumlah"]}>
          {rows.length === 0 ? (
            <EmptyRow colSpan={2} label="Belum ada data." />
          ) : (
            rows.map((r) => (
              <tr key={r.label} className={r.kind === "total" || r.kind === "subtotal" ? "font-medium" : ""}>
                <td className="px-3 py-3">{r.label}</td>
                <td className="px-3 py-3">{formatRupiah(r.value)}</td>
              </tr>
            ))
          )}
        </DataTable>
      </Card>
    </div>
  );
}
