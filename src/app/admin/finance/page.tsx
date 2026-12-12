import Link from "next/link";
import { PageHeader, Card, DataTable, EmptyRow, KpiCard } from "@/components/admin/admin-ui";
import { Guide } from "@/components/admin/guide";
import { FinanceEntryForm } from "@/components/admin/finance-entry-form";
import { adminFinance } from "@/lib/admin-queries";
import { financeSummary } from "@/lib/finance-reports";
import { formatDateShort, formatRupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminFinancePage() {
  const [{ entries, profitAllocations }, summary] = await Promise.all([
    adminFinance(),
    financeSummary(),
  ]);

  const pemasukan = entries.filter((e) => e.kind === "pemasukan").reduce((s, e) => s + e.amount, 0);
  const pengeluaran = entries.filter((e) => e.kind === "pengeluaran").reduce((s, e) => s + e.amount, 0);
  const modal = entries.filter((e) => e.kind === "modal").reduce((s, e) => s + e.amount, 0);
  const laba = pemasukan - pengeluaran;

  return (
    <div>
      <PageHeader
        title="Ringkasan Keuangan"
        subtitle="Modal usaha, pemasukan, pengeluaran, laba, dan alokasi laba bersih."
        action={<FinanceEntryForm />}
      />
      <Guide title="Petunjuk pengelolaan Finance">
        <ul>
          <li><strong>Modal Usaha</strong> adalah dana awal pemilik, terpisah dari <strong>Modal Persediaan</strong> di menu Products agar tidak tercatat ganda.</li>
          <li>Pemasukan dari pesanan yang sudah lunas dicatat otomatis; pembayaran yang belum berhasil tidak dihitung.</li>
          <li>Gunakan submenu di sidebar (HPP, Pricing, Laba Rugi, Cash Flow, BEP, Laporan) untuk analisis lanjutan.</li>
        </ul>
      </Guide>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Modal Usaha" value={formatRupiah(modal)} />
        <KpiCard label="Pemasukan" value={formatRupiah(pemasukan)} hint="Dari pesanan Paid, otomatis" />
        <KpiCard label="Pengeluaran" value={formatRupiah(pengeluaran)} />
        <KpiCard label="Laba Periode" value={formatRupiah(laba)} />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Omzet" value={formatRupiah(summary.omzet)} />
        <KpiCard label="Laba Kotor" value={formatRupiah(summary.labaKotor)} hint={`HPP ${formatRupiah(summary.hpp)}`} />
        <KpiCard label="Laba Bersih" value={formatRupiah(summary.labaBersih)} hint={`Margin ${summary.margin}%`} />
        <KpiCard label="Saldo Kas" value={formatRupiah(summary.saldoKas)} />
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { href: "/admin/finance/modal", label: "Modal Usaha" },
          { href: "/admin/finance/pemasukan", label: "Pemasukan" },
          { href: "/admin/finance/pengeluaran", label: "Pengeluaran" },
          { href: "/admin/finance/pembayaran", label: "Transaksi Pembayaran" },
          { href: "/admin/finance/hpp", label: "HPP Calculator" },
          { href: "/admin/finance/pricing", label: "Pricing Calculator" },
          { href: "/admin/finance/laba-rugi", label: "Laba Rugi" },
          { href: "/admin/finance/cash-flow", label: "Cash Flow" },
          { href: "/admin/finance/breakeven", label: "Break Even Point" },
          { href: "/admin/finance/alokasi", label: "Profit Allocation" },
          { href: "/admin/finance/laporan/penjualan", label: "Laporan Penjualan" },
          { href: "/admin/finance/laporan/persediaan", label: "Laporan Persediaan" },
          { href: "/admin/finance/laporan/pelanggan", label: "Laporan Pelanggan" },
          { href: "/admin/finance/laporan/marketing", label: "Laporan Marketing" },
          { href: "/admin/finance/laporan/kpi", label: "Laporan KPI" },
        ].map((l) => (
          <Link key={l.href} href={l.href} className="card p-4 text-sm transition-colors hover:border-plum-600">
            {l.label}
          </Link>
        ))}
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
      </Card>
    </div>
  );
}
