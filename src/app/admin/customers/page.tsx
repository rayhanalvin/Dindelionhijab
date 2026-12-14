import { PageHeader, Card, DataTable, EmptyRow, KpiCard } from "@/components/admin/admin-ui";
import { Guide } from "@/components/admin/guide";
import { StatusBadge, DemoBadge } from "@/components/ui/badges";
import { adminCustomers } from "@/lib/admin-queries";
import { formatDateShort, formatRupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

const segmentTone = { VIP: "brand", Repeat: "success", Baru: "neutral" } as const;

export default async function AdminCustomersPage() {
  const customers = await adminCustomers();
  // Data contoh dipisahkan agar statistik pelanggan aktual tetap akurat (Bab 9).
  const real = customers.filter((c) => !c.isDemo);
  const vipCount = real.filter((c) => c.segment === "VIP").length;
  const demoCount = customers.length - real.length;

  return (
    <div>
      <PageHeader
        title="Customers"
        subtitle="Database pelanggan, riwayat pembelian, total transaksi, dan segmentasi."
      />
      <Guide title="Petunjuk pengelolaan Customers">
        <ul>
          <li>Data dihitung otomatis dari pesanan pelanggan. Halaman ini untuk pemantauan.</li>
          <li>Segmen: <strong>Baru</strong> (0 pesanan selesai), <strong>Repeat</strong> (2+), <strong>VIP</strong> (belanja minimal Rp 2.000.000).</li>
          <li>Data pribadi hanya untuk admin (Bab 8).</li>
        </ul>
      </Guide>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <KpiCard label="Total Pelanggan Aktual" value={String(real.length)} hint={demoCount > 0 ? `Belum termasuk ${demoCount} akun contoh` : undefined} />
        <KpiCard label="Pelanggan VIP" value={String(vipCount)} hint="Total belanja minimal Rp 2.000.000" />
        <KpiCard label="Pelanggan Repeat" value={String(real.filter((c) => c.completedOrders >= 2).length)} hint="2 pesanan Completed atau lebih" />
      </div>

      <Card>
        <DataTable head={["Nama", "Username", "Email", "Total Belanja", "Pesanan", "Ulasan", "Segmen", "Bergabung"]}>
          {customers.length === 0 ? (
            <EmptyRow colSpan={8} label="Belum ada pelanggan." />
          ) : (
            customers.map((c) => (
              <tr key={c.id}>
                <td className="px-3 py-3">
                  <span className="inline-flex items-center gap-2">
                    {c.name}
                    {c.isDemo ? <DemoBadge /> : null}
                  </span>
                </td>
                <td className="px-3 py-3 font-mono text-xs">{c.username}</td>
                <td className="px-3 py-3 text-xs text-cocoa-500">{c.email}</td>
                <td className="px-3 py-3">{formatRupiah(c.totalSpend)}</td>
                <td className="px-3 py-3">{c.completedOrders}</td>
                <td className="px-3 py-3">{c.reviewCount}</td>
                <td className="px-3 py-3">
                  <StatusBadge label={c.segment} tone={segmentTone[c.segment]} />
                </td>
                <td className="px-3 py-3 text-xs text-cocoa-500">{formatDateShort(c.createdAt)}</td>
              </tr>
            ))
          )}
        </DataTable>
      </Card>

      <p className="mt-4 text-xs text-cocoa-500">
        Data pelanggan hanya dapat dilihat admin. Segmen: VIP (total belanja minimal
        Rp 2.000.000), Repeat (2 pesanan Completed atau lebih), Baru (lainnya).
      </p>
    </div>
  );
}
