import { PageHeader, Card, DataTable, EmptyRow, KpiCard } from "@/components/admin/admin-ui";
import { StatusBadge } from "@/components/ui/badges";
import { adminCustomers } from "@/lib/admin-queries";
import { formatDateShort, formatRupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

const segmentTone = { VIP: "brand", Repeat: "success", Baru: "neutral" } as const;

export default async function AdminCustomersPage() {
  const customers = await adminCustomers();
  const vipCount = customers.filter((c) => c.segment === "VIP").length;

  return (
    <div>
      <PageHeader
        title="Customers"
        subtitle="Database pelanggan, riwayat pembelian, total transaksi, produk favorit, ulasan, komplain, dan segmentasi."
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <KpiCard label="Total Pelanggan" value={String(customers.length)} />
        <KpiCard label="Pelanggan VIP" value={String(vipCount)} hint="Total belanja minimal Rp 2.000.000" />
        <KpiCard label="Pelanggan Repeat" value={String(customers.filter((c) => c.completedOrders >= 2).length)} hint="2 pesanan Completed atau lebih" />
      </div>

      <Card>
        <DataTable head={["Nama", "Username", "Email", "Total Belanja", "Pesanan", "Ulasan", "Segmen", "Bergabung"]}>
          {customers.length === 0 ? (
            <EmptyRow colSpan={8} label="Belum ada pelanggan." />
          ) : (
            customers.map((c) => (
              <tr key={c.id}>
                <td className="px-3 py-3">{c.name}</td>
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
