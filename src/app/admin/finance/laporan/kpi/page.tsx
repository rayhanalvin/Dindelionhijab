import { PageHeader, Card, DataTable } from "@/components/admin/admin-ui";
import { Guide } from "@/components/admin/guide";
import { financeSummary, salesReport, customerReport } from "@/lib/finance-reports";
import { formatRupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function KpiReportPage() {
  const [summary, sales, customers] = await Promise.all([
    financeSummary(),
    salesReport(),
    customerReport(),
  ]);

  const quadrants = [
    {
      title: "Keuangan",
      rows: [
        ["Omzet", formatRupiah(summary.omzet)],
        ["Laba Bersih", formatRupiah(summary.labaBersih)],
        ["Margin", `${summary.margin}%`],
        ["Saldo Kas", formatRupiah(summary.saldoKas)],
      ],
    },
    {
      title: "Pelanggan",
      rows: [
        ["Total Pelanggan", String(customers.total)],
        ["Pelanggan VIP", String(customers.vip)],
        ["Repeat", String(customers.repeat)],
        ["Rata-rata Belanja", formatRupiah(customers.avgSpend)],
      ],
    },
    {
      title: "Proses",
      rows: [
        ["Unit Terjual", `${summary.totalUnitTerjual} unit`],
        ["SKU di bawah minimum", String(sales.stokMinimum)],
        ["Stok Cacat", `${sales.stokCacat} unit`],
        ["Pembeli Unik", String(sales.pembeliCount)],
      ],
    },
    {
      title: "Pembelajaran & Pertumbuhan",
      rows: [
        ["Stok Tersedia", `${sales.stokTersedia} unit`],
        ["Nilai Persediaan", formatRupiah(summary.nilaiPersediaan)],
        ["Voucher Aktif", String(customers.activeVouchers)],
        ["Waitlist", String(customers.waitlist)],
      ],
    },
  ];

  return (
    <div>
      <PageHeader title="Laporan KPI & Evaluasi Bisnis" subtitle="Kartu skor berimbang dari data aktual." />
      <Guide title="Petunjuk Laporan KPI">
        <ul>
          <li>Empat perspektif: Keuangan, Pelanggan, Proses, serta Pembelajaran & Pertumbuhan.</li>
          <li>Seluruh angka dihitung otomatis dari pesanan, persediaan, dan basis pelanggan.</li>
        </ul>
      </Guide>
      <div className="grid gap-6 lg:grid-cols-2">
        {quadrants.map((q) => (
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
    </div>
  );
}
