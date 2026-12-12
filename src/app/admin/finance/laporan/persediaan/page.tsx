import { PageHeader, Card, KpiCard } from "@/components/admin/admin-ui";
import { Guide } from "@/components/admin/guide";
import { salesReport } from "@/lib/finance-reports";
import { formatRupiah } from "@/lib/format";
import { adminInventory } from "@/lib/admin-queries";

export const dynamic = "force-dynamic";

export default async function InventoryReportPage() {
  const [report, inventory] = await Promise.all([salesReport(), adminInventory()]);
  const nilaiPersediaan = inventory.reduce((s, r) => s + Math.max(0, r.stokSiap) * r.hppUnit, 0);
  const modalPersediaan = inventory.reduce((s, r) => s + r.stokSiap * r.hppUnit, 0);

  return (
    <div>
      <PageHeader title="Laporan Produk & Persediaan" subtitle="Ringkasan stok dan nilai persediaan." />
      <Guide title="Petunjuk Laporan Persediaan">
        <ul>
          <li>Nilai persediaan = stok siap x HPP per unit.</li>
          <li>Stok minimum menandai SKU yang perlu segera di-restock.</li>
        </ul>
      </Guide>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Jumlah SKU" value={String(report.produkCount)} />
        <KpiCard label="Stok Tersedia" value={`${report.stokTersedia} unit`} />
        <KpiCard label="Stok Terjual" value={`${report.stokTerjual} unit`} />
        <KpiCard label="Stok Cacat" value={`${report.stokCacat} unit`} />
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <KpiCard label="Nilai Persediaan" value={formatRupiah(nilaiPersediaan)} />
        <KpiCard label="Nilai Modal Persediaan" value={formatRupiah(modalPersediaan)} />
      </div>
      <Card title="Perhatian" className="mt-6">
        <p className="text-sm text-cocoa-600">
          {report.stokMinimum} SKU berada di bawah stok minimum dan perlu dipertimbangkan untuk restock.
        </p>
      </Card>
    </div>
  );
}
