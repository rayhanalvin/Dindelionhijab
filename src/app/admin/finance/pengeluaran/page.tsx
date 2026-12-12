import { PageHeader, Card, DataTable, EmptyRow, KpiCard } from "@/components/admin/admin-ui";
import { Guide } from "@/components/admin/guide";
import { FinanceEntryForm } from "@/components/admin/finance-entry-form";
import { adminFinance } from "@/lib/admin-queries";
import { formatDateShort, formatRupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function FinanceExpensePage() {
  const { entries } = await adminFinance();
  const expenses = entries.filter((e) => e.kind === "pengeluaran");
  const total = expenses.reduce((s, e) => s + e.amount, 0);

  return (
    <div>
      <PageHeader title="Pengeluaran" subtitle="Seluruh pengeluaran operasional bisnis." action={<FinanceEntryForm />} />
      <Guide title="Petunjuk pengelolaan Pengeluaran">
        <ul>
          <li>Catat biaya operasional (iklan, operasional, gaji, dll.) dengan kategori dan catatan.</li>
          <li>Pengeluaran untuk pembelian barang masuk sebaiknya dicatat di Products &gt; Modal Persediaan Awal.</li>
          <li>Pengeluaran mengurangi laba bersih dan saldo kas.</li>
        </ul>
      </Guide>
      <KpiCard label="Total Pengeluaran" value={formatRupiah(total)} />
      <Card title="Rincian Pengeluaran" className="mt-6">
        <DataTable head={["Tanggal", "Kategori", "Jumlah", "Catatan"]}>
          {expenses.length === 0 ? (
            <EmptyRow colSpan={4} label="Belum ada pengeluaran." />
          ) : (
            expenses.map((e) => (
              <tr key={e.id}>
                <td className="px-3 py-3 text-xs text-cocoa-500">{formatDateShort(e.date)}</td>
                <td className="px-3 py-3">{e.category}</td>
                <td className="px-3 py-3">{formatRupiah(e.amount)}</td>
                <td className="px-3 py-3 text-xs text-cocoa-500">{e.note}</td>
              </tr>
            ))
          )}
        </DataTable>
      </Card>
    </div>
  );
}
