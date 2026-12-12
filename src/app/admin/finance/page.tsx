import { PageHeader, Card, DataTable, EmptyRow, KpiCard } from "@/components/admin/admin-ui";
import { FinanceEntryForm } from "@/components/admin/finance-entry-form";
import { adminFinance } from "@/lib/admin-queries";
import { formatDateShort, formatRupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminFinancePage() {
  const { entries, profitAllocations } = await adminFinance();

  const pemasukan = entries.filter((e) => e.kind === "pemasukan").reduce((s, e) => s + e.amount, 0);
  const pengeluaran = entries.filter((e) => e.kind === "pengeluaran").reduce((s, e) => s + e.amount, 0);
  const modal = entries.filter((e) => e.kind === "modal").reduce((s, e) => s + e.amount, 0);
  const laba = pemasukan - pengeluaran;

  return (
    <div>
      <PageHeader
        title="Finance"
        subtitle="Modal, pemasukan, pengeluaran, kalkulator HPP dan harga, BEP, laba rugi, cash flow, dan alokasi laba."
        action={<FinanceEntryForm />}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Modal" value={formatRupiah(modal)} />
        <KpiCard label="Pemasukan" value={formatRupiah(pemasukan)} hint="Dari pesanan Paid, otomatis" />
        <KpiCard label="Pengeluaran" value={formatRupiah(pengeluaran)} />
        <KpiCard label="Laba Periode" value={formatRupiah(laba)} />
      </div>

      <Card title="Alokasi Laba Bersih per Periode" className="mt-6">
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
        <p className="mt-3 text-xs text-cocoa-500">
          Alokasi laba bersih per periode: 60% reinvestasi, 20% founder, 10%
          cadangan, dan 10% marketing/R&D. Disimpan sekali per bulan.
        </p>
      </Card>

      <Card title="Buku Kas (Modal, Pemasukan, Pengeluaran)" className="mt-6">
        <DataTable head={["Tanggal", "Jenis", "Kategori", "Jumlah", "Catatan"]}>
          {entries.length === 0 ? (
            <EmptyRow colSpan={5} label="Belum ada catatan kas." />
          ) : (
            entries.map((entry) => (
              <tr key={entry.id}>
                <td className="px-3 py-3 text-xs text-cocoa-500">{formatDateShort(entry.date)}</td>
                <td className="px-3 py-3 capitalize">{entry.kind}</td>
                <td className="px-3 py-3">{entry.category}</td>
                <td className="px-3 py-3">{formatRupiah(entry.amount)}</td>
                <td className="px-3 py-3 text-xs text-cocoa-500">{entry.note}</td>
              </tr>
            ))
          )}
        </DataTable>
        <p className="mt-3 text-xs text-cocoa-500">
          Pemasukan dari pesanan Paid dicatat otomatis. Catatan pengeluaran batch
          yang sama ditolak sebagai duplikat. Kalkulator HPP dan harga dikerjakan
          pada tahap integrasi berikutnya.
        </p>
      </Card>
    </div>
  );
}
