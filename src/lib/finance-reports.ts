import { prisma } from "@/lib/prisma";
import { stockAvailable } from "@/lib/business";

/**
 * Data laporan keuangan dan laporan bisnis yang dihitung dari transaksi aktual
 * (Bab 6 bagian Y dan Bab 8 laporan). Menjadi sumber angka untuk submenu Finance
 * setelah menu Reports digabung. Pemasukan hanya dari pesanan yang sudah lunas
 * (bukan PENDING_PAYMENT) agar tidak mencatat pembayaran yang belum berhasil.
 */
export interface FinanceSummary {
  omzet: number;
  hpp: number;
  labaKotor: number;
  pengeluaran: number;
  labaBersih: number;
  modalUsaha: number;
  modalPersediaan: number;
  saldoKas: number;
  arusKasMasuk: number;
  arusKasKeluar: number;
  margin: number;
  nilaiPersediaan: number;
  totalUnitTerjual: number;
}
export async function financeSummary(): Promise<FinanceSummary> {
  const [orders, expenses, capitals, purchases, variants] = await Promise.all([
    prisma.order.findMany({
      where: { status: { notIn: ["PENDING_PAYMENT", "CANCELLED"] }, isDemo: false },
      include: { items: true },
    }),
    prisma.expense.findMany({ where: { isDemo: false } }),
    prisma.capital.findMany({ where: { isDemo: false } }),
    prisma.inventoryPurchase.findMany(),
    prisma.variant.findMany({ include: { hpp: { orderBy: { recordedAt: "desc" }, take: 1 } } }),
  ]);

  const omzet = orders.reduce((s, o) => s + o.total, 0);
  const hpp = orders.flatMap((o) => o.items).reduce((s, i) => s + i.hppSnapshot * i.qty, 0);
  const labaKotor = omzet - hpp;
  const pengeluaran = expenses.reduce((s, e) => s + e.amount, 0);
  const labaBersih = labaKotor - pengeluaran;
  const modalUsaha = capitals.reduce((s, c) => s + c.amount, 0);
  const modalPersediaan = purchases.reduce((s, p) => s + p.totalCost, 0);
  const nilaiPersediaan = variants.reduce(
    (s, v) => s + Math.max(0, v.stokSiap) * (v.hpp[0]?.hppUnit ?? 0),
    0,
  );
  const totalUnitTerjual = orders.flatMap((o) => o.items).reduce((s, i) => s + i.qty, 0);
  const margin = omzet > 0 ? Math.round((labaBersih / omzet) * 100) : 0;

  return {
    omzet,
    hpp,
    labaKotor,
    pengeluaran,
    labaBersih,
    modalUsaha,
    modalPersediaan,
    saldoKas: modalUsaha + omzet - pengeluaran,
    arusKasMasuk: omzet,
    arusKasKeluar: pengeluaran,
    margin,
    nilaiPersediaan,
    totalUnitTerjual,
  };
}

/** Ringkasan penjualan dan produk untuk laporan. */
export async function salesReport() {
  const [orders, variants, customers] = await Promise.all([
    prisma.order.findMany({
      where: { status: { notIn: ["PENDING_PAYMENT", "CANCELLED"] }, isDemo: false },
      include: { items: true },
    }),
    prisma.variant.findMany({ include: { product: { select: { name: true } } } }),
    prisma.user.findMany({ where: { role: "PELANGGAN", isDemo: false }, include: { orders: true } }),
  ]);

  const byProduct = new Map<string, { qty: number; omzet: number }>();
  for (const item of orders.flatMap((o) => o.items)) {
    const cur = byProduct.get(item.productName) ?? { qty: 0, omzet: 0 };
    cur.qty += item.qty;
    cur.omzet += item.lineTotal;
    byProduct.set(item.productName, cur);
  }

  const stokTersedia = variants.reduce((s, v) => s + stockAvailable(v.stokSiap, v.reserved), 0);
  const stokTerjual = variants.reduce((s, v) => s + v.terjual, 0);
  const stokCacat = variants.reduce((s, v) => s + v.cacat, 0);
  const stokMinimum = variants.filter((v) => stockAvailable(v.stokSiap, v.reserved) < v.minimum).length;

  return {
    topProducts: [...byProduct.entries()]
      .sort((a, b) => b[1].omzet - a[1].omzet)
      .slice(0, 10)
      .map(([name, v]) => ({ name, ...v })),
    produkCount: variants.length,
    stokTersedia,
    stokTerjual,
    stokCacat,
    stokMinimum,
    pelangganCount: customers.length,
    pembeliCount: new Set(orders.map((o) => o.userId).filter(Boolean)).size,
  };
}

/** Laporan pelanggan dan marketing ringkas. */
export async function customerReport() {
  const [customers, vouchers, campaigns, waitlist] = await Promise.all([
    prisma.user.findMany({ where: { role: "PELANGGAN", isDemo: false }, include: { orders: true } }),
    prisma.voucher.findMany(),
    prisma.campaign.findMany(),
    prisma.waitlistEntry.count(),
  ]);

  const repeat = customers.filter(
    (c) => c.orders.filter((o) => o.status === "COMPLETED").length >= 2,
  ).length;
  const spend = customers.reduce(
    (s, c) =>
      s +
      c.orders
        .filter((o) => ["COMPLETED", "DELIVERED", "SHIPPED", "PAID"].includes(o.status))
        .reduce((sum, o) => sum + o.total, 0),
    0,
  );

  return {
    total: customers.length,
    repeat,
    vip: customers.filter((c) => {
      const spendPer = c.orders
        .filter((o) => ["COMPLETED", "DELIVERED", "SHIPPED", "PAID"].includes(o.status))
        .reduce((s, o) => s + o.total, 0);
      return spendPer >= 2000000;
    }).length,
    avgSpend: customers.length > 0 ? Math.round(spend / customers.length) : 0,
    activeVouchers: vouchers.filter((v) => v.isActive).length,
    voucherUsed: vouchers.reduce((s, v) => s + v.usedCount, 0),
    campaigns: campaigns.length,
    activeCampaigns: campaigns.filter((c) => c.isActive).length,
    waitlist,
  };
}
