import { PageHeader, Card, DataTable, EmptyRow, KpiCard } from "@/components/admin/admin-ui";
import { Guide } from "@/components/admin/guide";
import { financeSummary } from "@/lib/finance-reports";
import { formatRupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function FinanceCashFlowPage() {
  const summary = await financeSummary();
  const rows = [
    { label: "Arus kas masuk (penjualan lunas)", value: summary.arusKasMasuk },
    { label: "Arus kas keluar (pengeluaran)", value: -summary.arusKasKeluar },
    { label: "Modal usaha awal", value: summary.modalUsaha },
    { label: "Saldo kas akhir", value: summary.saldoKas },
  ];

  return (
    <div>
      <PageHeader title="Cash Flow" subtitle="Arus kas masuk dan keluar dari data transaksi aktual." />
      <Guide title="Petunjuk Cash Flow">
        <ul>
          <li>Arus kas masuk hanya dari pembayaran yang berhasil.</li>
          <li>Saldo kas = modal usaha + pemasukan - pengeluaran.</li>
        </ul>
      </Guide>
      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard label="Kas Masuk" value={formatRupiah(summary.arusKasMasuk)} />
        <KpiCard label="Kas Keluar" value={formatRupiah(summary.arusKasKeluar)} />
        <KpiCard label="Saldo Kas" value={formatRupiah(summary.saldoKas)} />
      </div>
      <Card title="Rincian Arus Kas" className="mt-6">
        <DataTable head={["Keterangan", "Jumlah"]}>
          {rows.map((r) => (
            <tr key={r.label} className={r.label.startsWith("Saldo") ? "font-medium" : ""}>
              <td className="px-3 py-3">{r.label}</td>
              <td className="px-3 py-3">{formatRupiah(r.value)}</td>
            </tr>
          ))}
          {rows.length === 0 ? <EmptyRow colSpan={2} label="Belum ada data." /> : null}
        </DataTable>
      </Card>
    </div>
  );
}
