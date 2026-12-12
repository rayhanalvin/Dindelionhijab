import { PageHeader, Card, DataTable, EmptyRow, KpiCard } from "@/components/admin/admin-ui";
import { Guide } from "@/components/admin/guide";
import { FinanceEntryForm } from "@/components/admin/finance-entry-form";
import { adminFinance } from "@/lib/admin-queries";
import { formatDateShort, formatRupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function FinanceIncomePage() {
  const { entries } = await adminFinance();
  const income = entries.filter((e) => e.kind === "pemasukan");
  const total = income.reduce((s, e) => s + e.amount, 0);

  return (
    <div>
      <PageHeader title="Pemasukan" subtitle="Seluruh pemasukan kas dari pesanan yang sudah lunas." action={<FinanceEntryForm />} />
      <Guide title="Petunjuk pengelolaan Pemasukan">
        <ul>
          <li>Pemasukan dari pesanan yang sudah lunas (Paid ke atas) dicatat <strong>otomatis</strong> dan tidak dapat diubah manual.</li>
          <li>Pesanan yang belum lunas atau dibatalkan tidak dihitung sebagai pemasukan.</li>
        </ul>
      </Guide>
      <KpiCard label="Total Pemasukan" value={formatRupiah(total)} />
      <Card title="Rincian Pemasukan" className="mt-6">
        <DataTable head={["Tanggal", "Kategori", "Jumlah", "Catatan"]}>
          {income.length === 0 ? (
            <EmptyRow colSpan={4} label="Belum ada pemasukan." />
          ) : (
            income.map((e) => (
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
