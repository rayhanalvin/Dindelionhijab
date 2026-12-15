import { PageHeader, Card, DataTable, EmptyRow, KpiCard } from "@/components/admin/admin-ui";
import { Guide } from "@/components/admin/guide";
import { Tabs } from "@/components/ui/tabs";
import { StatusBadge, DemoBadge } from "@/components/ui/badges";
import { FinanceLedger } from "@/components/admin/finance-ledger";
import { HppCalculator, PricingCalculator, type HppHistoryRow } from "@/components/admin/finance-calculators";
import { adminFinance } from "@/lib/admin-queries";
import { financeSummary } from "@/lib/finance-reports";
import { prisma } from "@/lib/prisma";
import { formatDateShort, formatDateTime, formatRupiah } from "@/lib/format";
import { PAYMENT_STATUS_LABEL } from "@/lib/types";

export const dynamic = "force-dynamic";

function toneOf(status: string): "success" | "error" | "warning" | "brand" | "neutral" {
  if (status === "SETTLEMENT") return "success";
  if (status === "FAILED" || status === "EXPIRED") return "error";
  if (status === "AWAITING_VERIFICATION") return "brand";
  if (status === "REFUNDED") return "neutral";
  return "warning";
}

/**
 * Kelola Keuangan: Pemasukan, Pengeluaran, Transaksi Pembayaran, HPP Calculator,
 * Pricing Calculator, dan Break Even Point dalam satu halaman bertab (Bab 7).
 */
export default async function FinanceManagePage() {
  const [{ entries }, summary, payments, variants, hppRows] = await Promise.all([
    adminFinance(),
    financeSummary(),
    prisma.payment.findMany({
      include: { order: { select: { orderNumber: true } } },
      orderBy: { createdAt: "desc" },
      take: 200,
    }),
    prisma.variant.findMany({
      include: { product: { select: { name: true } } },
      orderBy: [{ product: { name: "asc" } }, { colorName: "asc" }],
    }),
    prisma.hppSnapshot.findMany({
      include: { variant: { include: { product: { select: { name: true } } } } },
      orderBy: { recordedAt: "desc" },
      take: 200,
    }),
  ]);

  const hppHistory: HppHistoryRow[] = hppRows.map((row) => ({
    id: row.id,
    variantId: row.variantId,
    variantName: row.variant.product.name,
    sku: row.variant.sku,
    hppUnit: row.hppUnit,
    qty: row.qty,
    costMaterial: row.costMaterial,
    costLabel: row.costLabel,
    costHangtag: row.costHangtag,
    costPackaging: row.costPackaging,
    costSewing: row.costSewing,
    sewingMode: row.sewingMode === "UNIT" ? "UNIT" : "BATCH",
    costOther: row.costOther,
    marginPercent: row.marginPercent,
    sellingPrice: row.sellingPrice,
    profitPerUnit: row.profitPerUnit,
    note: row.note,
    recordedAt: row.recordedAt.toISOString(),
  }));

  const modalEntries = entries.filter((e) => e.kind === "modal");
  const income = entries.filter((e) => e.kind === "pemasukan");
  const expenses = entries.filter((e) => e.kind === "pengeluaran");
  // Data contoh tidak dihitung pada total agar laporan keuangan tetap aktual (Bab 9).
  const totalIncome = income.filter((e) => !e.isDemo).reduce((s, e) => s + e.amount, 0);
  const totalExpense = expenses.filter((e) => !e.isDemo).reduce((s, e) => s + e.amount, 0);
  const demoCount = entries.filter((e) => e.isDemo).length;
  const settlement = payments.filter((p) => p.status === "SETTLEMENT");
  const totalMasuk = settlement.reduce((s, p) => s + p.grossAmount, 0);

  const fixedCost = summary.pengeluaran;
  const cmRatio = summary.omzet > 0 ? summary.labaKotor / summary.omzet : 0;
  const bepRupiah = cmRatio > 0 ? Math.round(fixedCost / cmRatio) : 0;
  const avgPrice = summary.totalUnitTerjual > 0 ? Math.round(summary.omzet / summary.totalUnitTerjual) : 0;
  const bepUnit = avgPrice > 0 ? Math.ceil(bepRupiah / avgPrice) : 0;

  const modalTab = (
    <div>
      <div className="grid gap-4 sm:grid-cols-2">
        <KpiCard label="Total Modal Usaha" value={formatRupiah(summary.modalUsaha)} />
        <KpiCard label="Modal Persediaan (terpisah)" value={formatRupiah(summary.modalPersediaan)} />
      </div>
      <div className="mt-6">
        <FinanceLedger
          title="Riwayat Modal Usaha"
          kinds={["modal"]}
          emptyLabel="Belum ada catatan modal usaha."
          rows={modalEntries.map((e) => ({ id: e.id, date: e.date, category: e.category, amount: e.amount, note: e.note, kind: "modal" as const, isDemo: e.isDemo }))}
        />
      </div>
    </div>
  );

  const incomeTab = (
    <div>
      <KpiCard label="Total Pemasukan" value={formatRupiah(totalIncome)} />
      <div className="mt-6">
        <Card title="Rincian Pemasukan">
          <p className="mb-3 text-xs text-cocoa-500">
            Pemasukan dari pesanan yang sudah lunas dicatat otomatis dan tidak dapat diubah manual.
          </p>
          <DataTable head={["Tanggal", "Kategori", "Jumlah", "Catatan"]}>
            {income.length === 0 ? (
              <EmptyRow colSpan={4} label="Belum ada pemasukan." />
            ) : (
              income.map((e) => (
                <tr key={e.id}>
                  <td className="px-3 py-3 text-xs text-cocoa-500">{formatDateShort(e.date)}</td>
                  <td className="px-3 py-3">
                    <span className="inline-flex items-center gap-2">
                      {e.category}
                      {e.isDemo ? <DemoBadge /> : null}
                    </span>
                  </td>
                  <td className="px-3 py-3">{formatRupiah(e.amount)}</td>
                  <td className="px-3 py-3 text-xs text-cocoa-500">{e.note}</td>
                </tr>
              ))
            )}
          </DataTable>
        </Card>
      </div>
    </div>
  );

  const expenseTab = (
    <div>
      <KpiCard label="Total Pengeluaran" value={formatRupiah(totalExpense)} />
      <div className="mt-6">
        <FinanceLedger
          title="Rincian Pengeluaran"
          kinds={["pengeluaran"]}
          emptyLabel="Belum ada pengeluaran."
          rows={expenses.map((e) => ({ id: e.id, date: e.date, category: e.category, amount: e.amount, note: e.note, kind: "pengeluaran" as const, isDemo: e.isDemo }))}
        />
      </div>
    </div>
  );

  const paymentTab = (
    <Card>
      <p className="mb-4 text-sm text-cocoa-600">
        Total pembayaran berhasil: <strong>{formatRupiah(totalMasuk)}</strong> dari {settlement.length} transaksi.
      </p>
      <DataTable head={["Pesanan", "Provider", "Metode", "Total", "Status", "Tanggal"]}>
        {payments.length === 0 ? (
          <EmptyRow colSpan={6} label="Belum ada transaksi pembayaran." />
        ) : (
          payments.map((p) => (
            <tr key={p.id}>
              <td className="px-3 py-3 font-mono text-xs">{p.order.orderNumber}</td>
              <td className="px-3 py-3">{p.provider}</td>
              <td className="px-3 py-3">{p.methodLabel ?? "-"}</td>
              <td className="px-3 py-3">{formatRupiah(p.grossAmount)}</td>
              <td className="px-3 py-3">
                <StatusBadge label={PAYMENT_STATUS_LABEL[p.status]} tone={toneOf(p.status)} />
              </td>
              <td className="px-3 py-3 text-xs text-cocoa-500">{formatDateTime(p.createdAt.toISOString())}</td>
            </tr>
          ))
        )}
      </DataTable>
    </Card>
  );

  const bepTab = (
    <div>
      <div className="grid gap-4 sm:grid-cols-2">
        <KpiCard label="BEP (Rupiah)" value={formatRupiah(bepRupiah)} />
        <KpiCard label="BEP (Unit)" value={`${bepUnit} unit`} />
      </div>
      <Card title="Rincian Perhitungan" className="mt-6">
        <DataTable head={["Keterangan", "Nilai"]}>
          {[
            ["Biaya tetap (pengeluaran)", formatRupiah(fixedCost)],
            ["Rasio margin kontribusi", `${Math.round(cmRatio * 100)}%`],
            ["Harga jual rata-rata per unit", formatRupiah(avgPrice)],
            ["Break Even Point (Rp)", formatRupiah(bepRupiah)],
            ["Break Even Point (unit)", `${bepUnit} unit`],
          ].map(([k, v]) => (
            <tr key={k}>
              <td className="px-3 py-3">{k}</td>
              <td className="px-3 py-3">{v}</td>
            </tr>
          ))}
        </DataTable>
      </Card>
    </div>
  );

  return (
    <div>
      <PageHeader
        title="Kelola Keuangan"
        subtitle="Modal usaha, pemasukan, pengeluaran, pembayaran, dan kalkulator keuangan."
      />
      {demoCount > 0 ? (
        <p className="mb-4 rounded-[10px] border border-[#c08a2e]/40 bg-[#c08a2e]/10 px-4 py-3 text-xs text-[#8a621f]">
          Ada {demoCount} catatan bertanda <DemoBadge /> (data contoh/simulasi). Catatan ini tampil di daftar
          agar bisa dipelajari, tetapi tidak dihitung pada total pemasukan, pengeluaran, maupun laporan keuangan aktual.
        </p>
      ) : null}
      <Guide title="Petunjuk Kelola Keuangan">
        <ul>
          <li>Pemasukan dari pesanan lunas dicatat otomatis; cantumkan pengeluaran operasional secara manual.</li>
          <li>Pengeluaran untuk pembelian barang masuk lebih tepat dicatat di Products &gt; Modal Persediaan Awal.</li>
          <li>HPP Calculator dan Pricing Calculator membantu menetapkan harga jual dari biaya produksi.</li>
        </ul>
      </Guide>
      <Tabs
        items={[
          { id: "modal", label: "Modal Usaha", content: modalTab },
          { id: "pemasukan", label: "Pemasukan", content: incomeTab },
          { id: "pengeluaran", label: "Pengeluaran", content: expenseTab },
          { id: "pembayaran", label: "Transaksi Pembayaran", content: paymentTab },
          { id: "hpp", label: "HPP Calculator", content: <HppCalculator variants={variants.map((variant) => ({ id: variant.id, productName: variant.product.name, colorName: variant.colorName, sku: variant.sku }))} history={hppHistory} /> },
          { id: "pricing", label: "Pricing Calculator", content: <PricingCalculator history={hppHistory} /> },
          { id: "bep", label: "Break Even Point", content: bepTab },
        ]}
      />
    </div>
  );
}
