import { PageHeader, Card, DataTable, EmptyRow } from "@/components/admin/admin-ui";
import { Guide } from "@/components/admin/guide";
import { adminFinance } from "@/lib/admin-queries";
import { formatRupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function FinanceAllocationPage() {
  const { profitAllocations } = await adminFinance();

  return (
    <div>
      <PageHeader title="Profit Allocation" subtitle="Alokasi laba bersih per periode (60/20/10/10)." />
      <Guide title="Petunjuk Profit Allocation">
        <ul>
          <li>Alokasi laba bersih: 60% reinvestasi, 20% founder, 10% cadangan, 10% marketing/R&D.</li>
          <li>Disimpan sekali per bulan dan tidak dihitung ulang otomatis.</li>
        </ul>
      </Guide>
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
    </div>
  );
}
