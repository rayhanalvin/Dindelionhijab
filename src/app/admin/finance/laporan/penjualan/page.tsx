import { PageHeader, Card, DataTable, EmptyRow, KpiCard } from "@/components/admin/admin-ui";
import { Guide } from "@/components/admin/guide";
import { financeSummary, salesReport } from "@/lib/finance-reports";
import { formatRupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function SalesReportPage() {
  const [summary, report] = await Promise.all([financeSummary(), salesReport()]);

  return (
    <div>
      <PageHeader title="Laporan Penjualan" subtitle="Performa penjualan dari data pesanan aktual." />
      <Guide title="Petunjuk Laporan Penjualan">
        <ul>
          <li>Diurutkan dari produk dengan omzet tertinggi.</li>
          <li>Hanya pesanan lunas yang dihitung sebagai penjualan.</li>
        </ul>
      </Guide>
      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard label="Omzet" value={formatRupiah(summary.omzet)} />
        <KpiCard label="Unit Terjual" value={`${summary.totalUnitTerjual} unit`} />
        <KpiCard label="Laba Kotor" value={formatRupiah(summary.labaKotor)} />
      </div>
      <Card title="Produk Terlaris" className="mt-6">
        <DataTable head={["Produk", "Unit Terjual", "Omzet"]}>
          {report.topProducts.length === 0 ? (
            <EmptyRow colSpan={3} label="Belum ada penjualan." />
          ) : (
            report.topProducts.map((p) => (
              <tr key={p.name}>
                <td className="px-3 py-3">{p.name}</td>
                <td className="px-3 py-3">{p.qty}</td>
                <td className="px-3 py-3">{formatRupiah(p.omzet)}</td>
              </tr>
            ))
          )}
        </DataTable>
      </Card>
    </div>
  );
}
