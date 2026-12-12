import { PageHeader, Card, KpiCard } from "@/components/admin/admin-ui";
import { Guide } from "@/components/admin/guide";
import { customerReport } from "@/lib/finance-reports";

export const dynamic = "force-dynamic";

export default async function MarketingReportPage() {
  const report = await customerReport();

  return (
    <div>
      <PageHeader title="Laporan Marketing" subtitle="Kinerja voucher, campaign, dan waitlist." />
      <Guide title="Petunjuk Laporan Marketing">
        <ul>
          <li>Voucher aktif dan jumlah pemakaian membantu menilai efektivitas promo.</li>
          <li>Waitlist menandakan minat restock produk.</li>
        </ul>
      </Guide>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Voucher Aktif" value={String(report.activeVouchers)} />
        <KpiCard label="Voucher Terpakai" value={String(report.voucherUsed)} />
        <KpiCard label="Campaign" value={`${report.activeCampaigns} / ${report.campaigns}`} hint="Aktif / total" />
        <KpiCard label="Waitlist" value={String(report.waitlist)} />
      </div>
      <Card title="Catatan" className="mt-6">
        <p className="text-sm text-cocoa-600">
          Kelola voucher dan campaign di menu Marketing. Angka di sini diperbarui otomatis.
        </p>
      </Card>
    </div>
  );
}
