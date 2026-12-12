import { PageHeader, Card, DataTable, EmptyRow, KpiCard } from "@/components/admin/admin-ui";
import { Guide } from "@/components/admin/guide";
import { customerReport } from "@/lib/finance-reports";
import { adminCustomers } from "@/lib/admin-queries";
import { formatRupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function CustomerReportPage() {
  const [report, customers] = await Promise.all([customerReport(), adminCustomers()]);

  return (
    <div>
      <PageHeader title="Laporan Pelanggan" subtitle="Ringkasan basis pelanggan dan nilai belanja." />
      <Guide title="Petunjuk Laporan Pelanggan">
        <ul>
          <li>Segmen pelanggan: Baru, Repeat, dan VIP (belanja minimal Rp 2.000.000).</li>
          <li>Rata-rata belanja dihitung dari pesanan lunas.</li>
        </ul>
      </Guide>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Total Pelanggan" value={String(report.total)} />
        <KpiCard label="Repeat" value={String(report.repeat)} />
        <KpiCard label="VIP" value={String(report.vip)} />
        <KpiCard label="Rata-rata Belanja" value={formatRupiah(report.avgSpend)} />
      </div>
      <Card title="Pelanggan Teratas" className="mt-6">
        <DataTable head={["Nama", "Username", "Total Belanja", "Segmen"]}>
          {customers.length === 0 ? (
            <EmptyRow colSpan={4} label="Belum ada pelanggan." />
          ) : (
            customers
              .slice()
              .sort((a, b) => b.totalSpend - a.totalSpend)
              .slice(0, 15)
              .map((c) => (
                <tr key={c.id}>
                  <td className="px-3 py-3">{c.name}</td>
                  <td className="px-3 py-3 font-mono text-xs">{c.username}</td>
                  <td className="px-3 py-3">{formatRupiah(c.totalSpend)}</td>
                  <td className="px-3 py-3">{c.segment}</td>
                </tr>
              ))
          )}
        </DataTable>
      </Card>
    </div>
  );
}
