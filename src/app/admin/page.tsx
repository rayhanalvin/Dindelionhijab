import { PageHeader, KpiCard, Card } from "@/components/admin/admin-ui";
import { SalesChart } from "@/components/admin/sales-chart";
import { StatusBadge } from "@/components/ui/badges";
import { adminDashboard } from "@/lib/admin-queries";
import { formatRupiah } from "@/lib/format";
import { ORDER_STATUS_LABEL } from "@/lib/types";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ periode?: string }>;
}) {
  const { periode = "hariini" } = await searchParams;
  const data = await adminDashboard(periode);
  const periodOptions = [
    ["hariini", "Hari ini"],
    ["kemarin", "Kemarin"],
    ["7hari", "7 hari"],
    ["30hari", "30 hari"],
    ["bulanini", "Bulan ini"],
  ] as const;

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="KPI, grafik, dan status pesanan. Filter periode mengubah angka dan grafik."
      />

      <nav aria-label="Filter periode dashboard" className="mb-5 flex flex-wrap gap-2">
        {periodOptions.map(([value, label]) => (
          <Link
            key={value}
            href={`/admin?periode=${value}`}
            className={periode === value ? "btn btn-primary" : "btn btn-secondary"}
            aria-current={periode === value ? "page" : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Omzet" value={formatRupiah(data.omzet)} hint="Pesanan Paid dan selesai" />
        <KpiCard label="Laba" value={formatRupiah(data.laba)} hint={`Margin ${data.margin}%`} />
        <KpiCard label="Pesanan" value={String(data.pesananCount)} hint="Semua kanal" />
        <KpiCard label="Pelanggan" value={String(data.pelangganCount)} hint={`Repeat ${data.repeat}%`} />
        <KpiCard label="Produk Terjual" value={`${data.produkTerjual} unit`} />
        <KpiCard label="Stok Tersedia" value={`${data.stokTersedia} unit`} />
        <KpiCard label="Saldo Kas" value={formatRupiah(data.saldoKas)} />
        <KpiCard label="Pengeluaran" value={formatRupiah(data.pengeluaran)} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card title="Grafik Penjualan">
          <SalesChart />
        </Card>
        <div className="space-y-6">
          <Card title="Status Pesanan">
            <ul className="space-y-2 text-sm">
              {Object.entries(data.byStatus).length === 0 ? (
                <li className="text-cocoa-500">Belum ada pesanan.</li>
              ) : (
                Object.entries(data.byStatus).map(([status, count]) => (
                  <li key={status} className="flex items-center justify-between">
                    <StatusBadge label={ORDER_STATUS_LABEL[status as keyof typeof ORDER_STATUS_LABEL] ?? status} tone="brand" />
                    <span>{count}</span>
                  </li>
                ))
              )}
            </ul>
          </Card>
          <Card title="Warna Terlaris">
            {data.topColors.length === 0 ? (
              <p className="text-sm text-cocoa-500">Belum ada penjualan.</p>
            ) : (
              <ul className="space-y-2 text-sm text-cocoa-600">
                {data.topColors.map((c) => (
                  <li key={c.colorName} className="flex justify-between">
                    <span>{c.colorName}</span>
                    <span>{c.qty} unit</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <Card title="Cash Flow">
            <ul className="space-y-2 text-sm text-cocoa-600">
              <li className="flex justify-between"><span>Omzet</span><span>{formatRupiah(data.omzet)}</span></li>
              <li className="flex justify-between"><span>Pengeluaran</span><span>-{formatRupiah(data.pengeluaran)}</span></li>
              <li className="flex justify-between border-t border-plum-100 pt-2 font-medium text-cocoa-800">
                <span>Saldo</span><span>{formatRupiah(data.saldoKas)}</span>
              </li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
