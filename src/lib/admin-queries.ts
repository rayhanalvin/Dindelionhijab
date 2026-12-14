import { prisma } from "@/lib/prisma";
import { stockAvailable } from "@/lib/business";
import { segmentOf } from "@/lib/data";
import type {
  CustomerView,
  FinanceEntry,
  InventoryRow,
  ProfitAllocationView,
  StockMovementView,
  VoucherView,
} from "@/lib/types";

function dashboardPeriod(period: string): { start?: Date; end: Date } {
  const now = new Date();
  const end = new Date(now);
  const start = new Date(now);
  if (period === "kemarin") {
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - 1);
    end.setHours(0, 0, 0, 0);
  } else if (period === "7hari") {
    start.setDate(start.getDate() - 6);
    start.setHours(0, 0, 0, 0);
  } else if (period === "30hari") {
    start.setDate(start.getDate() - 29);
    start.setHours(0, 0, 0, 0);
  } else if (period === "bulanini") {
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
  } else {
    start.setHours(0, 0, 0, 0);
  }
  return { start, end };
}

export async function adminDashboard(period = "hariini") {
  const [orders, variants, customers, expenses, capitals] = await Promise.all([
    prisma.order.findMany({ where: { isDemo: false }, include: { items: true } }),
    prisma.variant.findMany(),
    prisma.user.findMany({ where: { role: "PELANGGAN", isDemo: false } }),
    prisma.expense.findMany({ where: { isDemo: false } }),
    prisma.capital.findMany({ where: { isDemo: false } }),
  ]);

  const { start, end } = dashboardPeriod(period);
  const scopedOrders = start
    ? orders.filter((o) => o.createdAt >= start && (period === "kemarin" ? o.createdAt < end : true))
    : orders;
  const omzetOrders = scopedOrders.filter(
    (o) => o.status !== "CANCELLED" && o.status !== "PENDING_PAYMENT",
  );
  const omzet = omzetOrders.reduce((s, o) => s + o.total, 0);
  const hppTotal = omzetOrders
    .flatMap((o) => o.items)
    .reduce((s, i) => s + i.hppSnapshot * i.qty, 0);
  const scopedExpenses = start
    ? expenses.filter((e) => e.date >= start && (period === "kemarin" ? e.date < end : true))
    : expenses;
  const pengeluaran = scopedExpenses.reduce((s, e) => s + e.amount, 0);
  const laba = omzet - hppTotal - pengeluaran;
  const modalTotal = capitals.reduce((s, c) => s + c.amount, 0);
  const saldoKas = modalTotal + omzet - pengeluaran;
  const produkTerjual = omzetOrders.flatMap((o) => o.items).reduce((s, i) => s + i.qty, 0);
  const stokTersedia = variants.reduce(
    (s, v) => s + stockAvailable(v.stokSiap, v.reserved),
    0,
  );
  const margin = omzet > 0 ? Math.round((laba / omzet) * 100) : 0;

  const completedByUser = new Map<string, number>();
  for (const o of orders) {
    if (o.status === "COMPLETED" && o.userId) {
      completedByUser.set(o.userId, (completedByUser.get(o.userId) ?? 0) + 1);
    }
  }
  const repeat = customers.length > 0
    ? Math.round(
        ([...customers].filter((c) => (completedByUser.get(c.id) ?? 0) >= 2).length /
          customers.length) *
          100,
      )
    : 0;

  const byStatus = scopedOrders.reduce<Record<string, number>>((acc, o) => {
    acc[o.status] = (acc[o.status] ?? 0) + 1;
    return acc;
  }, {});

  const soldByColor = new Map<string, number>();
  for (const item of omzetOrders.flatMap((o) => o.items)) {
    soldByColor.set(item.colorName, (soldByColor.get(item.colorName) ?? 0) + item.qty);
  }

  return {
    omzet,
    laba,
    pengeluaran,
    saldoKas,
    produkTerjual,
    stokTersedia,
    margin,
    repeat,
    pesananCount: scopedOrders.length,
    pelangganCount: customers.length,
    byStatus,
    topColors: [...soldByColor.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([colorName, qty]) => ({ colorName, qty })),
  };
}

export async function adminOrders() {
  return prisma.order.findMany({
    include: { items: true, shipment: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function adminProducts() {
  return prisma.product.findMany({
    include: { variants: { include: { media: true } }, media: true, category: true, collection: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function adminProductOptions() {
  const [categories, collections] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.collection.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  return { categories, collections };
}

export async function adminInventory(): Promise<InventoryRow[]> {
  const variants = await prisma.variant.findMany({
    include: {
      product: { select: { name: true } },
      hpp: { orderBy: { recordedAt: "desc" }, take: 1 },
    },
    orderBy: { sku: "asc" },
  });
  return variants.map((v) => ({
    variantId: v.id,
    productName: v.product.name,
    colorName: v.colorName,
    colorHex: v.colorHex,
    sku: v.sku,
    stokSiap: v.stokSiap,
    reserved: v.reserved,
    terjual: v.terjual,
    cacat: v.cacat,
    minimum: v.minimum,
    hppUnit: v.hpp[0]?.hppUnit ?? 0,
  }));
}

export async function adminStockMovements(): Promise<StockMovementView[]> {
  const moves = await prisma.stockMovement.findMany({
    include: { variant: { select: { sku: true, colorName: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return moves.map((m) => ({
    id: m.id,
    sku: m.variant.sku,
    colorName: m.variant.colorName,
    type: m.type,
    qty: m.qty,
    refType: m.refType,
    refId: m.refId,
    note: m.note ?? undefined,
    createdAt: m.createdAt.toISOString(),
  }));
}

/** Pembelian/persediaan barang per SKU beserta ringkasan nilai persediaan. */
export async function adminInventoryPurchases() {
  const rows = await prisma.inventoryPurchase.findMany({
    include: { variant: { include: { product: { select: { name: true } } } } },
    orderBy: { date: "desc" },
  });
  return rows.map((r) => ({
    id: r.id,
    variantId: r.variantId,
    productName: r.variant.product.name,
    colorName: r.variant.colorName,
    sku: r.variant.sku,
    qty: r.qty,
    hppPerUnit: r.hppPerUnit,
    totalCost: r.totalCost,
    date: r.date.toISOString(),
    note: r.note ?? "",
  }));
}

/** Kategori dan koleksi untuk pengelolaan di menu Products. */
export async function adminTaxonomy() {
  const [categories, collections] = await Promise.all([
    prisma.category.findMany({
      include: { _count: { select: { products: true } } },
      orderBy: { name: "asc" },
    }),
    prisma.collection.findMany({
      include: { _count: { select: { products: true } } },
      orderBy: { name: "asc" },
    }),
  ]);
  return {
    categories: categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug, productCount: c._count.products })),
    collections: collections.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      heroImage: c.heroImage,
      launchDate: c.launchDate?.toISOString() ?? "",
      status: c.status,
      productCount: c._count.products,
    })),
  };
}

/** Daftar varian warna seluruh produk untuk submenu Varian Warna. */
export async function adminVariants() {
  const rows = await prisma.variant.findMany({
    include: { product: { select: { name: true } } },
    orderBy: [{ product: { name: "asc" } }, { colorName: "asc" }],
  });
  return rows.map((v) => ({
    id: v.id,
    productId: v.productId,
    productName: v.product.name,
    colorName: v.colorName,
    colorHex: v.colorHex,
    sku: v.sku,
    price: v.price,
    promoPrice: v.promoPrice ?? 0,
    stokSiap: v.stokSiap,
    minimum: v.minimum,
  }));
}

export async function adminCustomers(): Promise<CustomerView[]> {
  const users = await prisma.user.findMany({
    where: { role: "PELANGGAN" },
    include: {
      orders: { include: { items: true } },
      reviews: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return users.map((u) => {
    const completed = u.orders.filter((o) =>
      ["COMPLETED", "DELIVERED", "SHIPPED"].includes(o.status),
    );
    const totalSpend = completed.reduce((s, o) => s + o.total, 0);
    const colorCount = new Map<string, number>();
    for (const item of completed.flatMap((o) => o.items)) {
      colorCount.set(item.productName, (colorCount.get(item.productName) ?? 0) + item.qty);
    }
    const favorite = [...colorCount.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "-";
    const completedCount = u.orders.filter((o) => o.status === "COMPLETED").length;
    return {
      id: u.id,
      name: u.name,
      username: u.username ?? "-",
      email: u.email,
      whatsapp: u.whatsapp ?? "-",
      city: "-",
      totalSpend,
      completedOrders: completedCount,
      favoriteProduct: favorite,
      segment: segmentOf(totalSpend, completedCount),
      reviewCount: u.reviews.length,
      ticketCount: 0,
      isDemo: u.isDemo,
      createdAt: u.createdAt.toISOString(),
    };
  });
}

export async function adminFinance() {
  const [expenses, capitals, allocations, paidOrders] = await Promise.all([
    prisma.expense.findMany({ orderBy: { date: "desc" } }),
    prisma.capital.findMany({ orderBy: { date: "desc" } }),
    prisma.profitAllocation.findMany({ orderBy: { periodMonth: "desc" } }),
    prisma.order.findMany({
      where: { status: { notIn: ["PENDING_PAYMENT", "CANCELLED"] } },
    }),
  ]);

  const entries: FinanceEntry[] = [
    ...capitals.map((c) => ({
      id: c.id,
      date: c.date.toISOString(),
      category: "Modal",
      amount: c.amount,
      note: c.note ?? undefined,
      kind: "modal" as const,
      isDemo: c.isDemo,
    })),
    ...paidOrders.map((o) => ({
      id: `ord-${o.id}`,
      date: (o.paidAt ?? o.createdAt).toISOString(),
      category: "Penjualan",
      amount: o.total,
      note: o.orderNumber,
      kind: "pemasukan" as const,
      isDemo: o.isDemo,
    })),
    ...expenses.map((e) => ({
      id: e.id,
      date: e.date.toISOString(),
      category: e.category,
      amount: e.amount,
      note: e.note ?? undefined,
      kind: "pengeluaran" as const,
      isDemo: e.isDemo,
    })),
  ].sort((a, b) => (a.date < b.date ? 1 : -1));

  const profitAllocations: ProfitAllocationView[] = allocations.map((a) => ({
    periodMonth: a.periodMonth,
    totalProfit: a.totalProfit,
    reinvestasi: a.reinvestasi,
    founder: a.founder,
    cadangan: a.cadangan,
    marketingRd: a.marketingRd,
  }));

  return { entries, profitAllocations };
}

export async function adminVouchers(): Promise<VoucherView[]> {
  const rows = await prisma.voucher.findMany({ orderBy: { endAt: "desc" } });
  return rows.map((v) => ({
    id: v.id,
    code: v.code,
    type: v.type,
    value: v.value,
    minSpend: v.minSpend,
    quota: v.quota ?? undefined,
    usedCount: v.usedCount,
    scope: v.scope,
    startAt: v.startAt.toISOString(),
    endAt: v.endAt.toISOString(),
    isActive: v.isActive,
  }));
}

export async function adminCampaigns() {
  return prisma.campaign.findMany({ orderBy: { startAt: "desc" } });
}

export async function adminWaitlist() {
  const rows = await prisma.waitlistEntry.findMany({
    include: { variant: { include: { product: { select: { name: true } } } } },
    orderBy: { createdAt: "desc" },
  });
  return rows.map((w) => ({
    id: w.id,
    email: w.email,
    productName: w.variant.product.name,
    colorName: w.variant.colorName,
    notifiedAt: w.notifiedAt?.toISOString(),
  }));
}

export async function adminContent() {
  const [blocks, slides, runningImages] = await Promise.all([
    prisma.contentBlock.findMany({ orderBy: { key: "asc" } }),
    prisma.heroSlide.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.runningImage.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  return { blocks, slides, runningImages };
}

export async function adminNotifications(userId: string) {
  return prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 30,
  });
}

export async function adminAuditLogs() {
  return prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 20 });
}
