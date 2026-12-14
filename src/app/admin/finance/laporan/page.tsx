import { PageHeader, Card, DataTable, EmptyRow, KpiCard } from "@/components/admin/admin-ui";
import { Guide } from "@/components/admin/guide";
import { Tabs } from "@/components/ui/tabs";
import { adminFinance, adminInventory, adminCustomers } from "@/lib/admin-queries";
import { financeSummary, salesReport, customerReport } from "@/lib/finance-reports";
import { formatDateShort, formatRupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

/**
 * Laporan & Evaluasi: seluruh laporan bisnis dan evaluasi dalam satu halaman
 * bertab (Bab 7, Bab 9). Seluruh angka mengikuti data sumber secara otomatis.
 */
export default async function FinanceReportsPage() {
  const [{ entries, profitAllocations }, summary, sales, customers, customerList, inventory] = await Promise.all([
    adminFinance(),
    financeSummary(),
    salesReport(),
    customerReport(),
    adminCustomers(),
    adminInventory(),
  ]);

  const nilaiPersediaan = inventory.reduce((s, r) => s + Math.max(0, r.stokSiap) * r.hppUnit, 0);
  const modalPersediaan = inventory.reduce((s, r) => s + r.stokSiap * r.hppUnit, 0);

  const labaRugiRows = [
    { label: "Omzet (pendapatan penjualan)", value: summary.omzet, strong: false },
    { label: "HPP (harga pokok penjualan)", value: -summary.hpp, strong: false },
    { label: "Laba Kotor", value: summary.labaKotor, strong: true },
    ...entries
      .filter((e) => e.kind === "pengeluaran")
      .map((e) => ({ label: `Pengeluaran - ${e.category} (${formatDateShort(e.date)})`, value: -e.amount, strong: false })),
    { label: "Laba Bersih", value: summary.labaBersih, strong: true },
  ];

  const salesTab = (
    <div>
      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard label="Omzet" value={formatRupiah(summary.omzet)} />
        <KpiCard label="Unit Terjual" value={`${summary.totalUnitTerjual} unit`} />
        <KpiCard label="Laba Kotor" value={formatRupiah(summary.labaKotor)} />
      </div>
      <Card title="Produk Terlaris" className="mt-6">
        <DataTable head={["Produk", "Unit Terjual", "Omzet"]}>
          {sales.topProducts.length === 0 ? (
            <EmptyRow colSpan={3} label="Belum ada penjualan." />
          ) : (
            sales.topProducts.map((p) => (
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

  const inventoryTab = (
    <div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Jumlah SKU" value={String(sales.produkCount)} />
        <KpiCard label="Stok Tersedia" value={`${sales.stokTersedia} unit`} />
        <KpiCard label="Stok Terjual" value={`${sales.stokTerjual} unit`} />
        <KpiCard label="Stok Cacat" value={`${sales.stokCacat} unit`} />
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <KpiCard label="Nilai Persediaan" value={formatRupiah(nilaiPersediaan)} />
        <KpiCard label="Nilai Modal Persediaan" value={formatRupiah(modalPersediaan)} />
      </div>
      <Card title="Perhatian" className="mt-6">
        <p className="text-sm text-cocoa-600">
          {sales.stokMinimum} SKU berada di bawah stok minimum dan perlu dipertimbangkan untuk restock.
        </p>
      </Card>
    </div>
  );

  const customerTab = (
    <div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Total Pelanggan" value={String(customers.total)} />
        <KpiCard label="Repeat" value={String(customers.repeat)} />
        <KpiCard label="VIP" value={String(customers.vip)} />
        <KpiCard label="Rata-rata Belanja" value={formatRupiah(customers.avgSpend)} />
      </div>
      <Card title="Pelanggan Teratas" className="mt-6">
        <DataTable head={["Nama", "Username", "Total Belanja", "Segmen"]}>
          {customerList.length === 0 ? (
            <EmptyRow colSpan={4} label="Belum ada pelanggan." />
          ) : (
            customerList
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

  const marketingTab = (
    <div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Voucher Aktif" value={String(customers.activeVouchers)} />
        <KpiCard label="Voucher Terpakai" value={String(customers.voucherUsed)} />
        <KpiCard label="Campaign" value={`${customers.activeCampaigns} / ${customers.campaigns}`} hint="Aktif / total" />
        <KpiCard label="Waitlist" value={String(customers.waitlist)} />
      </div>
      <Card title="Catatan" className="mt-6">
        <p className="text-sm text-cocoa-600">
          Kelola voucher dan campaign di menu Marketing. Angka di sini diperbarui otomatis.
        </p>
      </Card>
    </div>
  );

  const labaRugiTab = (
    <div>
      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard label="Laba Kotor" value={formatRupiah(summary.labaKotor)} />
        <KpiCard label="Laba Bersih" value={formatRupiah(summary.labaBersih)} />
        <KpiCard label="Margin" value={`${summary.margin}%`} />
      </div>
      <Card title="Rincian Laba Rugi" className="mt-6">
        <DataTable head={["Keterangan", "Jumlah"]}>
          {labaRugiRows.map((r) => (
            <tr key={r.label} className={r.strong ? "font-medium" : ""}>
              <td className="px-3 py-3">{r.label}</td>
              <td className="px-3 py-3">{formatRupiah(r.value)}</td>
            </tr>
          ))}
        </DataTable>
      </Card>
    </div>
  );

  const cashFlowTab = (
    <div>
      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard label="Kas Masuk" value={formatRupiah(summary.arusKasMasuk)} />
        <KpiCard label="Kas Keluar" value={formatRupiah(summary.arusKasKeluar)} />
        <KpiCard label="Saldo Kas" value={formatRupiah(summary.saldoKas)} />
      </div>
      <Card title="Rincian Arus Kas" className="mt-6">
        <DataTable head={["Keterangan", "Jumlah"]}>
          {[
            ["Arus kas masuk (penjualan lunas)", summary.arusKasMasuk],
            ["Arus kas keluar (pengeluaran)", -summary.arusKasKeluar],
            ["Modal usaha awal", summary.modalUsaha],
            ["Saldo kas akhir", summary.saldoKas],
          ].map(([k, v]) => (
            <tr key={String(k)} className={String(k).startsWith("Saldo") ? "font-medium" : ""}>
              <td className="px-3 py-3">{k}</td>
              <td className="px-3 py-3">{formatRupiah(Number(v))}</td>
            </tr>
          ))}
        </DataTable>
      </Card>
    </div>
  );

  const alokasiTab = (
    <Card>
      <DataTable head={["Periode", "Laba Bersih", "Reinvestasi 60%", "Founder 20%", "Cadangan 10%", "Marketing/R&D 10%"]}>
        {profitAllocations.length === 0 ? (
          <EmptyRow colSpan={6} label="Belum ada alokasi laba." />
        ) : (
          profitAllocations.map((a) => (
            <tr key={a.periodMonth}>
              <td className="px-3 py-3">{a.periodMonth}</td>
              <td className="px-3 py-3">{formatRupiah(a.totalProfit)}</td>
              <td className="px-3 py-3">{formatRupiah(a.reinvestasi)}</td>
              <td className="px-3 py-3">{formatRupiah(a.founder)}</td>
              <td className="px-3 py-3">{formatRupiah(a.cadangan)}</td>
              <td className="px-3 py-3">{formatRupiah(a.marketingRd)}</td>
            </tr>
          ))
        )}
      </DataTable>
    </Card>
  );

  const kpiQuadrants = [
    { title: "Keuangan", rows: [["Omzet", formatRupiah(summary.omzet)], ["Laba Bersih", formatRupiah(summary.labaBersih)], ["Margin", `${summary.margin}%`], ["Saldo Kas", formatRupiah(summary.saldoKas)]] },
    { title: "Pelanggan", rows: [["Total Pelanggan", String(customers.total)], ["Pelanggan VIP", String(customers.vip)], ["Repeat", String(customers.repeat)], ["Rata-rata Belanja", formatRupiah(customers.avgSpend)]] },
    { title: "Proses", rows: [["Unit Terjual", `${summary.totalUnitTerjual} unit`], ["SKU di bawah minimum", String(sales.stokMinimum)], ["Stok Cacat", `${sales.stokCacat} unit`], ["Pembeli Unik", String(sales.pembeliCount)]] },
    { title: "Pembelajaran & Pertumbuhan", rows: [["Stok Tersedia", `${sales.stokTersedia} unit`], ["Nilai Persediaan", formatRupiah(summary.nilaiPersediaan)], ["Voucher Aktif", String(customers.activeVouchers)], ["Waitlist", String(customers.waitlist)]] },
  ];

  const kpiTab = (
    <div className="grid gap-6 lg:grid-cols-2">
      {kpiQuadrants.map((q) => (
        <Card key={q.title} title={q.title}>
          <DataTable head={["Ukuran", "Nilai"]}>
            {q.rows.map(([k, v]) => (
              <tr key={k}>
                <td className="px-3 py-3">{k}</td>
                <td className="px-3 py-3">{v}</td>
              </tr>
            ))}
          </DataTable>
        </Card>
      ))}
    </div>
  );

  return (
    <div>
      <PageHeader
        title="Laporan & Evaluasi"
        subtitle="Seluruh laporan bisnis dan evaluasi dari data aktual."
      />
      <Guide title="Petunjuk Laporan & Evaluasi">
        <ul>
          <li>Seluruh angka dihitung otomatis dari pesanan, persediaan, pelanggan, dan catatan keuangan.</li>
          <li>Hanya pembayaran yang berhasil dihitung sebagai pemasukan; transaksi sama tidak dihitung dua kali.</li>
          <li>Gunakan tab untuk berpindah laporan tanpa membuka banyak halaman.</li>
        </ul>
      </Guide>
      <Tabs
        items={[
          { id: "penjualan", label: "Penjualan", content: salesTab },
          { id: "persediaan", label: "Produk & Persediaan", content: inventoryTab },
          { id: "pelanggan", label: "Pelanggan", content: customerTab },
          { id: "marketing", label: "Marketing", content: marketingTab },
          { id: "laba", label: "Laba Rugi", content: labaRugiTab },
          { id: "cash", label: "Cash Flow", content: cashFlowTab },
          { id: "alokasi", label: "Profit Allocation", content: alokasiTab },
          { id: "kpi", label: "KPI & Evaluasi", content: kpiTab },
        ]}
      />
    </div>
  );
}
