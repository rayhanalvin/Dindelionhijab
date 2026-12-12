import { PageHeader, Card, DataTable, EmptyRow, KpiCard } from "@/components/admin/admin-ui";
import { adminCustomers, adminDashboard, adminInventory } from "@/lib/admin-queries";
import { formatRupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage() {
  const [dash, inventory, customers] = await Promise.all([
    adminDashboard(),
    adminInventory(),
    adminCustomers(),
  ]);

  const belowMin = inventory.filter((r) => Math.max(0, r.stokSiap - r.reserved) < r.minimum).length;

  const balanced = {
    keuangan: [
      ["Omzet", formatRupiah(dash.omzet)],
      ["Laba", formatRupiah(dash.laba)],
    ],
    pelanggan: [
      ["Jumlah pelanggan", String(customers.length)],
      ["Pelanggan VIP", String(customers.filter((c) => c.segment === "VIP").length)],
    ],
    proses: [
      ["Pesanan diproses", String(dash.pesananCount)],
      ["SKU di bawah minimum", String(belowMin)],
    ],
    pembelajaran: [
      ["Stok tersedia", `${dash.stokTersedia} unit`],
      ["Produk terjual", `${dash.produkTerjual} unit`],
    ],
  };

  return (
    <div>
      <PageHeader
        title="Reports"
        subtitle="Laporan penjualan, stok, produk, produksi, supplier, keuangan, pelanggan, marketing, dan KPI Balanced Scorecard."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard label="Omzet" value={formatRupiah(dash.omzet)} />
        <KpiCard label="Pesanan" value={String(dash.pesananCount)} />
        <KpiCard label="Pelanggan" value={String(dash.pelangganCount)} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="KPI Balanced Scorecard: Keuangan dan Pelanggan">
          <DataTable head={["Ukuran", "Nilai"]}>
            {[...balanced.keuangan, ...balanced.pelanggan].map(([k, v]) => (
              <tr key={k}>
                <td className="px-3 py-3">{k}</td>
                <td className="px-3 py-3 font-medium">{v}</td>
              </tr>
            ))}
          </DataTable>
        </Card>
        <Card title="KPI Balanced Scorecard: Proses Internal dan Pembelajaran">
          <DataTable head={["Ukuran", "Nilai"]}>
            {[...balanced.proses, ...balanced.pembelajaran].map(([k, v]) => (
              <tr key={k}>
                <td className="px-3 py-3">{k}</td>
                <td className="px-3 py-3 font-medium">{v}</td>
              </tr>
            ))}
          </DataTable>
        </Card>
      </div>

      <Card title="SKU di Bawah Stok Minimum" className="mt-6">
        <DataTable head={["Produk", "SKU", "Tersedia", "Minimum"]}>
          {inventory.filter((r) => Math.max(0, r.stokSiap - r.reserved) < r.minimum).length === 0 ? (
            <EmptyRow colSpan={4} label="Semua SKU di atas stok minimum." />
          ) : (
            inventory
              .filter((r) => Math.max(0, r.stokSiap - r.reserved) < r.minimum)
              .map((r) => (
                <tr key={r.variantId}>
                  <td className="px-3 py-3">{r.productName} ({r.colorName})</td>
                  <td className="px-3 py-3 font-mono text-xs">{r.sku}</td>
                  <td className="px-3 py-3">{Math.max(0, r.stokSiap - r.reserved)}</td>
                  <td className="px-3 py-3">{r.minimum}</td>
                </tr>
              ))
          )}
        </DataTable>
        <p className="mt-3 text-xs text-cocoa-500">
          Laporan dihitung dari data yang sama dengan dashboard dan Finance. Ekspor
          PDF dan Excel dikerjakan pada tahap integrasi berikutnya.
        </p>
      </Card>
    </div>
  );
}
