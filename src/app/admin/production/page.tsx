import { PageHeader, Card, DataTable, EmptyRow } from "@/components/admin/admin-ui";
import { StatusBadge } from "@/components/ui/badges";
import { adminBatches, adminSuppliers } from "@/lib/admin-queries";
import { formatDateShort, formatRupiah } from "@/lib/format";
import { BATCH_STATUS_LABEL, QC_STATUS_LABEL } from "@/lib/types";

export const dynamic = "force-dynamic";

function supplierScore(
  s: { price: number; leadTimeDays: number; moq: number; qualityScore: number },
  all: { price: number; leadTimeDays: number; moq: number; qualityScore: number }[],
): number {
  const minPrice = Math.min(...all.map((x) => x.price));
  const minLead = Math.min(...all.map((x) => x.leadTimeDays));
  const minMoq = Math.min(...all.map((x) => x.moq));
  const priceScore = (minPrice / s.price) * 5;
  const leadScore = (minLead / s.leadTimeDays) * 5;
  const moqScore = (minMoq / s.moq) * 5;
  return priceScore * 0.4 + leadScore * 0.2 + moqScore * 0.15 + s.qualityScore * 0.25;
}

export default async function AdminProductionPage() {
  const [suppliers, batches] = await Promise.all([adminSuppliers(), adminBatches()]);
  const ranked = [...suppliers].sort((a, b) => supplierScore(b, suppliers) - supplierScore(a, suppliers));

  return (
    <div>
      <PageHeader
        title="Production & Suppliers"
        subtitle="Database supplier, perbandingan berbobot, prototype, batch produksi, biaya, dan QC."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Perbandingan Supplier (skor berbobot)">
          {ranked.length === 0 ? (
            <p className="text-sm text-cocoa-500">Belum ada supplier.</p>
          ) : (
            <DataTable head={["Peringkat", "Supplier", "Harga", "MOQ", "Lead Time", "Skor"]}>
              {ranked.map((s, i) => (
                <tr key={s.id}>
                  <td className="px-3 py-3">{i + 1}</td>
                  <td className="px-3 py-3">
                    {s.name}
                    <span className="block text-xs text-cocoa-500">{s.contact}</span>
                  </td>
                  <td className="px-3 py-3">{formatRupiah(s.price)}</td>
                  <td className="px-3 py-3">{s.moq}</td>
                  <td className="px-3 py-3">{s.leadTimeDays} hari</td>
                  <td className="px-3 py-3 font-medium text-plum-700">{supplierScore(s, suppliers).toFixed(2)}</td>
                </tr>
              ))}
            </DataTable>
          )}
          <p className="mt-3 text-xs text-cocoa-500">
            Bobot: harga 40%, lead time 20%, MOQ 15%, kualitas QC 25%. Skor 1 sampai 5 per kriteria.
          </p>
        </Card>

        <Card title="Batch Produksi">
          <DataTable head={["Kode", "Produk", "Diterima", "Lolos QC", "QC", "Status", "Biaya Total"]}>
            {batches.length === 0 ? (
              <EmptyRow colSpan={7} label="Belum ada batch." />
            ) : (
              batches.map((b) => {
                const total = b.costMaterial + b.costLabel + b.costHangtag + b.costPackaging + b.costOther;
                const hppUnit = b.qtyOrdered > 0 ? Math.round(total / b.qtyOrdered) : 0;
                return (
                  <tr key={b.id}>
                    <td className="px-3 py-3 font-mono text-xs">{b.code}</td>
                    <td className="px-3 py-3">
                      {b.productName}
                      <span className="block text-xs text-cocoa-500">{b.supplierName}</span>
                    </td>
                    <td className="px-3 py-3">{b.qtyReceived}</td>
                    <td className="px-3 py-3">{b.qtyPassedQc}</td>
                    <td className="px-3 py-3">
                      <StatusBadge
                        label={QC_STATUS_LABEL[b.qcStatus]}
                        tone={b.qcStatus === "LOLOS" ? "success" : b.qcStatus === "GAGAL" ? "error" : "warning"}
                      />
                    </td>
                    <td className="px-3 py-3">
                      <StatusBadge label={BATCH_STATUS_LABEL[b.status]} tone="neutral" />
                    </td>
                    <td className="px-3 py-3">
                      {formatRupiah(total)}
                      <span className="block text-xs text-cocoa-500">HPP {formatRupiah(hppUnit)} per unit</span>
                    </td>
                  </tr>
                );
              })
            )}
          </DataTable>
          <p className="mt-3 text-xs text-cocoa-500">
            Hanya unit lolos QC masuk stok jual. Jumlah lolos QC tidak boleh lebih
            dari jumlah diterima.
          </p>
        </Card>
      </div>

      <Card title="Riwayat Batch" className="mt-6">
        <DataTable head={["Kode", "Dibuat", "Status"]}>
          {batches.length === 0 ? (
            <EmptyRow colSpan={3} label="Belum ada batch." />
          ) : (
            batches.map((b) => (
              <tr key={b.id}>
                <td className="px-3 py-3 font-mono text-xs">{b.code}</td>
                <td className="px-3 py-3 text-xs text-cocoa-500">{formatDateShort(b.createdAt)}</td>
                <td className="px-3 py-3">{BATCH_STATUS_LABEL[b.status]}</td>
              </tr>
            ))
          )}
        </DataTable>
      </Card>
    </div>
  );
}
