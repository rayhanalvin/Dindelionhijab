import { PageHeader, Card, DataTable, EmptyRow, KpiCard } from "@/components/admin/admin-ui";
import { Guide } from "@/components/admin/guide";
import { StatusBadge } from "@/components/ui/badges";
import { VoucherManager } from "@/components/admin/voucher-manager";
import { CampaignManager } from "@/components/admin/campaign-manager";
import { adminCampaigns, adminVouchers, adminWaitlist, adminOrders } from "@/lib/admin-queries";
import { formatRupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminMarketingPage() {
  const [vouchers, campaigns, waitlist, orders] = await Promise.all([
    adminVouchers(),
    adminCampaigns(),
    adminWaitlist(),
    adminOrders(),
  ]);
  // Data contoh tidak dihitung pada analytics omzet aktual (Bab 9).
  const realOrders = orders.filter((o) => !o.isDemo && o.status !== "CANCELLED" && o.status !== "PENDING_PAYMENT");
  const omzet = realOrders.reduce((s, o) => s + o.total, 0);
  const demoOrders = orders.filter((o) => o.isDemo).length;

  return (
    <div>
      <PageHeader
        title="Marketing"
        subtitle="Kelola campaign dan voucher, pantau waitlist dan restock."
      />
      <Guide title="Petunjuk pengelolaan Marketing">
        <ul>
          <li><strong>Voucher</strong> dipakai pelanggan di Shopping Bag/Checkout. Atur kode, tipe (persen/nominal), kuota, dan masa berlaku.</li>
          <li><strong>Campaign</strong> mencatat periode promosi internal (tidak tampil otomatis tanpa carousel).</li>
          <li><strong>Waitlist</strong> berisi email pelanggan yang menunggu restock; notifikasi dikirim otomatis saat stok kembali.</li>
        </ul>
      </Guide>

      <div className="space-y-6">
        <VoucherManager vouchers={vouchers} />
        <CampaignManager campaigns={campaigns.map((c) => ({ id: c.id, name: c.name, type: c.type, description: c.description, startAt: c.startAt.toISOString(), endAt: c.endAt.toISOString(), isActive: c.isActive }))} />

        <Card title="Waitlist dan Restock">
          <DataTable head={["Email", "Produk", "Warna", "Notifikasi"]}>
            {waitlist.length === 0 ? (
              <EmptyRow colSpan={4} label="Belum ada pendaftar waitlist." />
            ) : (
              waitlist.map((w) => (
                <tr key={w.id}>
                  <td className="px-3 py-3 text-xs">{w.email}</td>
                  <td className="px-3 py-3">{w.productName}</td>
                  <td className="px-3 py-3">{w.colorName}</td>
                  <td className="px-3 py-3">
                    {w.notifiedAt ? <StatusBadge label="Sudah dikabari" tone="success" /> : <StatusBadge label="Menunggu restock" tone="warning" />}
                  </td>
                </tr>
              ))
            )}
          </DataTable>
        </Card>

        <Card title="Analytics dari Data Pesanan">
          <div className="grid gap-4 sm:grid-cols-3">
            <KpiCard label="Omzet Semua Kanal" value={formatRupiah(omzet)} hint={demoOrders > 0 ? `${demoOrders} pesanan contoh tidak dihitung` : undefined} />
            <KpiCard label="Jumlah Pesanan" value={String(realOrders.length)} />
            <KpiCard label="Voucher Dipakai" value={String(vouchers.reduce((s, v) => s + v.usedCount, 0))} />
          </div>
          <p className="mt-4 text-xs text-cocoa-500">
            Analytics hanya menampilkan jumlah pesanan dan omzet dari data pesanan,
            bukan angka dari layanan luar.
          </p>
        </Card>
      </div>
    </div>
  );
}
