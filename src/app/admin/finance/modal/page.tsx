import { PageHeader, Card, DataTable, EmptyRow, KpiCard } from "@/components/admin/admin-ui";
import { Guide } from "@/components/admin/guide";
import { adminFinance } from "@/lib/admin-queries";
import { financeSummary } from "@/lib/finance-reports";
import { formatDateShort, formatRupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function FinanceModalPage() {
  const [{ entries }, summary] = await Promise.all([adminFinance(), financeSummary()]);
  const modalEntries = entries.filter((e) => e.kind === "modal");

  return (
    <div>
      <PageHeader title="Modal Usaha" subtitle="Dana awal pemilik untuk operasional bisnis." />
      <Guide title="Petunjuk pengelolaan Modal Usaha">
        <ul>
          <li>Modal usaha di sini adalah dana pemilik, <strong>bukan</strong> modal persediaan.</li>
          <li>Modal persediaan dicatat di menu Products &gt; Modal Persediaan Awal agar tidak tercatat ganda.</li>
          <li>Tambahkan modal lewat tombol pada halaman Ringkasan Keuangan.</li>
        </ul>
      </Guide>
      <div className="grid gap-4 sm:grid-cols-2">
        <KpiCard label="Total Modal Usaha" value={formatRupiah(summary.modalUsaha)} />
        <KpiCard label="Modal Persediaan (terpisah)" value={formatRupiah(summary.modalPersediaan)} />
      </div>
      <Card title="Riwayat Modal Usaha" className="mt-6">
        <DataTable head={["Tanggal", "Kategori", "Jumlah", "Catatan"]}>
          {modalEntries.length === 0 ? (
            <EmptyRow colSpan={4} label="Belum ada catatan modal usaha." />
          ) : (
            modalEntries.map((e) => (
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
