import { PageHeader, Card, DataTable, KpiCard } from "@/components/admin/admin-ui";
import { Guide } from "@/components/admin/guide";
import { financeSummary } from "@/lib/finance-reports";
import { formatRupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function FinanceBreakEvenPage() {
  const summary = await financeSummary();
  const fixedCost = summary.pengeluaran;
  const contributionMarginRatio = summary.omzet > 0 ? (summary.labaKotor / summary.omzet) : 0;
  const bepRupiah = contributionMarginRatio > 0 ? Math.round(fixedCost / contributionMarginRatio) : 0;
  const avgPrice = summary.totalUnitTerjual > 0 ? Math.round(summary.omzet / summary.totalUnitTerjual) : 0;
  const bepUnit = avgPrice > 0 ? Math.ceil(bepRupiah / avgPrice) : 0;

  const rows = [
    { label: "Biaya tetap (pengeluaran)", value: formatRupiah(fixedCost) },
    { label: "Rasio margin kontribusi", value: `${Math.round(contributionMarginRatio * 100)}%` },
    { label: "Harga jual rata-rata per unit", value: formatRupiah(avgPrice) },
    { label: "Break Even Point (Rp)", value: formatRupiah(bepRupiah) },
    { label: "Break Even Point (unit)", value: `${bepUnit} unit` },
  ];

  return (
    <div>
      <PageHeader title="Break Even Point" subtitle="Titik impas berdasarkan biaya tetap dan margin kontribusi." />
      <Guide title="Petunjuk Break Even Point">
        <ul>
          <li>BEP dihitung dari pengeluaran sebagai biaya tetap dan margin kontribusi aktual.</li>
          <li>BEP (Rp) = biaya tetap / rasio margin kontribusi.</li>
          <li>Angka diperbarui otomatis mengikuti transaksi terbaru.</li>
        </ul>
      </Guide>
      <div className="grid gap-4 sm:grid-cols-2">
        <KpiCard label="BEP (Rupiah)" value={formatRupiah(bepRupiah)} />
        <KpiCard label="BEP (Unit)" value={`${bepUnit} unit`} />
      </div>
      <Card title="Rincian Perhitungan" className="mt-6">
        <DataTable head={["Keterangan", "Nilai"]}>
          {rows.map((r) => (
            <tr key={r.label}>
              <td className="px-3 py-3">{r.label}</td>
              <td className="px-3 py-3">{r.value}</td>
            </tr>
          ))}
        </DataTable>
      </Card>
    </div>
  );
}
