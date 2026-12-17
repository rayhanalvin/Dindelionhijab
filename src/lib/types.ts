export type Role = "PELANGGAN" | "ADMIN";

export type ProductStatus = "DRAFT" | "PUBLISHED" | "COMING_SOON" | "ARCHIVED";

export type OrderStatus =
  | "PENDING_PAYMENT"
  | "PAID"
  | "PROCESSING"
  | "PACKED"
  | "SHIPPED"
  | "DELIVERED"
  | "COMPLETED"
  | "CANCELLED"
  | "RETURN"
  | "REFUNDED";

export type PaymentStatus =
  | "PENDING"
  | "AWAITING_VERIFICATION"
  | "SETTLEMENT"
  | "EXPIRED"
  | "FAILED"
  | "REFUNDED";

export type ChannelType =
  | "WEBSITE"
  | "APLIKASI"
  | "SHOPEE"
  | "WHATSAPP"
  | "INSTAGRAM"
  | "OFFLINE";

export type ReturnStatus = "DIAJUKAN" | "DISETUJUI" | "DITOLAK" | "SELESAI";

export type VoucherType = "PERSEN" | "NOMINAL";

export type VoucherScope = "PUBLIK" | "AKUN_TERTENTU";

export type BatchStatus = "PROTOTYPE" | "PRODUKSI" | "QC" | "SELESAI";

export type QcStatus = "MENUNGGU" | "LOLOS" | "GAGAL";

/** Urutan status pesanan tetap sesuai Bab 6 bagian Q. */
export const ORDER_STATUS_FLOW: OrderStatus[] = [
  "PENDING_PAYMENT",
  "PAID",
  "PROCESSING",
  "PACKED",
  "SHIPPED",
  "DELIVERED",
  "COMPLETED",
];

const FINAL_ORDER_STATUSES: OrderStatus[] = ["CANCELLED", "REFUNDED", "RETURN", "COMPLETED"];

/**
 * Pilihan status berikutnya yang SAH dari sebuah status pesanan. Dipakai
 * dropdown admin agar hanya menampilkan transisi yang diizinkan server,
 * sehingga tidak muncul lagi pesan "perpindahan status tidak diizinkan".
 */
export function nextOrderStatuses(from: OrderStatus): OrderStatus[] {
  if (from === "CANCELLED" || from === "REFUNDED") return [];
  if (from === "COMPLETED") return ["RETURN"];
  if (from === "RETURN") return ["REFUNDED", "CANCELLED"];
  if (from === "DELIVERED") return ["COMPLETED", "RETURN", "REFUNDED", "CANCELLED"];

  const options: OrderStatus[] = [];
  const index = ORDER_STATUS_FLOW.indexOf(from);
  if (index >= 0 && index + 1 < ORDER_STATUS_FLOW.length) {
    options.push(ORDER_STATUS_FLOW[index + 1]);
  }
  // Pembatalan selalu tersedia selama pesanan belum tuntas.
  if (!FINAL_ORDER_STATUSES.includes(from)) options.push("CANCELLED");
  return options;
}

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "Menunggu Pembayaran",
  PAID: "Pembayaran Terverifikasi",
  PROCESSING: "Pesanan Diproses",
  PACKED: "Pesanan Dikemas",
  SHIPPED: "Dalam Pengiriman",
  DELIVERED: "Pesanan Diterima",
  COMPLETED: "Pesanan Selesai",
  CANCELLED: "Dibatalkan",
  RETURN: "Retur",
  REFUNDED: "Refund",
};

/** Label status yang menyesuaikan metode penerimaan (Kirim vs Ambil di Toko). */
export const ORDER_STATUS_LABEL_PICKUP: Partial<Record<OrderStatus, string>> = {
  PENDING_PAYMENT: "Menunggu Pengambilan",
  PACKED: "Siap Diambil",
  SHIPPED: "Siap Diambil",
  DELIVERED: "Sudah Diambil",
};

export function orderStatusLabel(
  status: OrderStatus,
  fulfillment?: "DELIVERY" | "PICKUP",
): string {
  if (fulfillment === "PICKUP" && ORDER_STATUS_LABEL_PICKUP[status]) {
    return ORDER_STATUS_LABEL_PICKUP[status] as string;
  }
  return ORDER_STATUS_LABEL[status];
}

export const ORDER_STATUS_DESCRIPTION: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "Pesanan dibuat, menunggu pembayaran sebelum 24 jam.",
  PAID: "Pembayaran terverifikasi dan stok dialokasikan.",
  PROCESSING: "Pesanan sedang disiapkan.",
  PACKED: "Pesanan sudah dikemas dan siap dikirim.",
  SHIPPED: "Pesanan dalam pengiriman lewat ekspedisi.",
  DELIVERED: "Pesanan diterima penerima.",
  COMPLETED: "Pesanan selesai dan bisa diulas.",
  CANCELLED: "Pesanan dibatalkan dan stok dilepas.",
  RETURN: "Pengajuan retur sedang diproses.",
  REFUNDED: "Dana sudah dikembalikan.",
};

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  PENDING: "Menunggu Pembayaran",
  AWAITING_VERIFICATION: "Menunggu Verifikasi",
  SETTLEMENT: "Berhasil",
  EXPIRED: "Kedaluwarsa",
  FAILED: "Gagal",
  REFUNDED: "Dikembalikan",
};

export const CHANNEL_LABEL: Record<ChannelType, string> = {
  WEBSITE: "Website",
  APLIKASI: "Aplikasi",
  SHOPEE: "Shopee",
  WHATSAPP: "WhatsApp",
  INSTAGRAM: "Instagram",
  OFFLINE: "Offline",
};

export const RETURN_STATUS_LABEL: Record<ReturnStatus, string> = {
  DIAJUKAN: "Diajukan",
  DISETUJUI: "Disetujui",
  DITOLAK: "Ditolak",
  SELESAI: "Selesai",
};

export const PRODUCT_STATUS_LABEL: Record<ProductStatus, string> = {
  DRAFT: "Draft",
  PUBLISHED: "Published",
  COMING_SOON: "Coming Soon",
  ARCHIVED: "Archived",
};

export const BATCH_STATUS_LABEL: Record<BatchStatus, string> = {
  PROTOTYPE: "Prototype",
  PRODUKSI: "Produksi",
  QC: "QC",
  SELESAI: "Selesai",
};

export const QC_STATUS_LABEL: Record<QcStatus, string> = {
  MENUNGGU: "Menunggu",
  LOLOS: "Lolos",
  GAGAL: "Gagal",
};

export interface MediaItem {
  id: string;
  /** Kosong berarti placeholder berlabel "Foto produk". */
  url: string;
  type: "image" | "video";
  altText: string;
  variantId?: string;
  sortOrder: number;
}

export interface Variant {
  id: string;
  colorName: string;
  colorHex: string;
  sku: string;
  price: number;
  promoPrice?: number;
  stokSiap: number;
  reserved: number;
  terjual: number;
  cacat: number;
  minimum: number;
}

export interface Product {
  id: string;
  code: string;
  name: string;
  slug: string;
  description: string;
  material: string;
  size: string;
  texture: string;
  draping: string;
  finishing: string;
  careInstructions: string;
  packaging: string;
  weightGram: number;
  basePrice: number;
  promoPrice?: number;
  isFeatured: boolean;
  status: ProductStatus;
  seoTitle?: string;
  seoDescription?: string;
  categorySlug: string;
  collectionSlug?: string;
  variants: Variant[];
  media: MediaItem[];
}

export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface Collection {
  id: string;
  name: string;
  slug: string;
  description: string;
  heroImage: string;
  launchDate?: string;
  status: ProductStatus;
  productSlugs: string[];
}

export interface Review {
  id: string;
  productSlug: string;
  userName: string;
  rating: number;
  body: string;
  photos: string[];
  isApproved: boolean;
  verified: boolean;
  createdAt: string;
}

export interface OrderItemView {
  id: string;
  productName: string;
  colorName: string;
  sku: string;
  unitPrice: number;
  qty: number;
  lineTotal: number;
}

export interface OrderView {
  id: string;
  orderNumber: string;
  channel: ChannelType;
  status: OrderStatus;
  fulfillment?: "DELIVERY" | "PICKUP";
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  recipientName: string;
  whatsapp: string;
  city: string;
  province: string;
  courier?: string;
  courierService?: string;
  resi?: string;
  resiStatus?: string;
  trackingStatus?: string;
  resiHistory?: TrackingStep[];
  isDemo?: boolean;
  createdAt: string;
  paymentDueAt?: string;
  paidAt?: string;
  events?: OrderEventView[];
  items: OrderItemView[];
}

export interface OrderEventView {
  id: string;
  status: string;
  label: string;
  note?: string | null;
  courier?: string | null;
  resi?: string | null;
  createdAt: string;
}

export interface TrackingStep {
  time: string;
  description: string;
}

export interface AddressView {
  id: string;
  label: string;
  recipientName: string;
  whatsapp: string;
  province: string;
  city: string;
  district: string;
  postalCode: string;
  fullAddress: string;
  isDefault: boolean;
}

export interface VoucherView {
  id: string;
  code: string;
  type: VoucherType;
  value: number;
  minSpend: number;
  quota?: number;
  usedCount: number;
  scope: VoucherScope;
  startAt: string;
  endAt: string;
  isActive: boolean;
}

export interface ReturnRequestView {
  id: string;
  orderNumber: string;
  reason: string;
  photos: string[];
  status: ReturnStatus;
  adminNote?: string;
  refundAmount?: number;
  createdAt: string;
}

export interface CustomerView {
  id: string;
  name: string;
  username: string;
  email: string;
  whatsapp: string;
  city: string;
  totalSpend: number;
  completedOrders: number;
  favoriteProduct: string;
  segment: "VIP" | "Repeat" | "Baru";
  reviewCount: number;
  ticketCount: number;
  isDemo?: boolean;
  createdAt: string;
}

export interface SupplierView {
  id: string;
  name: string;
  contact: string;
  phone: string;
  price: number;
  moq: number;
  leadTimeDays: number;
  qualityScore: number;
}

export interface BatchView {
  id: string;
  code: string;
  productName: string;
  supplierName: string;
  qtyOrdered: number;
  qtyReceived: number;
  qtyPassedQc: number;
  qcStatus: QcStatus;
  status: BatchStatus;
  costMaterial: number;
  costLabel: number;
  costHangtag: number;
  costPackaging: number;
  costOther: number;
  createdAt: string;
}

export interface StockMovementView {
  id: string;
  sku: string;
  colorName: string;
  type:
    | "MASUK"
    | "KELUAR"
    | "RESERVASI"
    | "LEPAS_RESERVASI"
    | "ALOKASI_TERJUAL"
    | "CACAT"
    | "RETUR";
  qty: number;
  refType: string;
  refId: string;
  note?: string;
  createdAt: string;
}

export interface InventoryRow {
  variantId: string;
  productName: string;
  colorName: string;
  colorHex: string;
  sku: string;
  stokSiap: number;
  reserved: number;
  terjual: number;
  cacat: number;
  minimum: number;
  hppUnit: number;
}

export interface FinanceEntry {
  id: string;
  date: string;
  category: string;
  amount: number;
  note?: string;
  kind: "pemasukan" | "pengeluaran" | "modal";
  isDemo?: boolean;
}

export interface ProfitAllocationView {
  periodMonth: string;
  totalProfit: number;
  reinvestasi: number;
  founder: number;
  cadangan: number;
  marketingRd: number;
}

export interface CampaignView {
  id: string;
  name: string;
  type: string;
  description?: string;
  startAt: string;
  endAt: string;
  isActive: boolean;
}

export interface WaitlistEntryView {
  id: string;
  email: string;
  productName: string;
  colorName: string;
  notifiedAt?: string;
}

export interface NotificationView {
  id: string;
  type: "ORDER" | "WEBHOOK_FAIL" | "STOCK_MIN" | "COMPLAINT";
  title: string;
  body: string;
  readAt?: string;
  createdAt: string;
}

export interface AuditLogView {
  id: string;
  actor: string;
  action: string;
  entity: string;
  entityId: string;
  createdAt: string;
}

export interface SessionUser {
  id: string;
  username: string;
  name: string;
  email: string;
  whatsapp?: string;
  role: Role;
}

export interface BagItemView {
  variantId: string;
  productSlug: string;
  productName: string;
  colorName: string;
  colorHex: string;
  sku: string;
  price: number;
  promoPrice?: number;
  stokSiap: number;
  reserved: number;
  qty: number;
  selected: boolean;
}
