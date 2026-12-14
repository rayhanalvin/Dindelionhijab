import { prisma } from "@/lib/prisma";
import {
  getApprovedReviews,
  getCategories,
  getCollectionBySlug,
  getContentBlocksWithImages,
  getContentMap,
  getFeaturedProducts,
  getHeroSlides,
  getProductBySlug,
  getPublicCollections,
  getPublicProducts,
  getRelatedProducts,
  getRunningImages,
  getSetting,
} from "@/lib/queries";
import { effectivePrice } from "@/lib/business";
import type {
  AddressView,
  BagItemView,
  Collection,
  CustomerView,
  InventoryRow,
  OrderView,
  Product,
  Review,
  SessionUser,
  VoucherView,
} from "@/lib/types";

type ProductRow = Awaited<ReturnType<typeof getPublicProducts>>[number];

export function toProductView(row: ProductRow): Product {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    slug: row.slug,
    description: row.description,
    material: row.material,
    size: row.size,
    texture: row.texture,
    draping: row.draping,
    finishing: row.finishing,
    careInstructions: row.careInstructions,
    packaging: row.packaging,
    weightGram: row.weightGram,
    basePrice: row.basePrice,
    promoPrice: row.promoPrice ?? undefined,
    isFeatured: row.isFeatured,
    status: row.status,
    seoTitle: row.seoTitle ?? undefined,
    seoDescription: row.seoDescription ?? undefined,
    categorySlug: row.category?.slug ?? "",
    collectionSlug: row.collection?.slug ?? undefined,
    variants: row.variants.map((v) => ({
      id: v.id,
      colorName: v.colorName,
      colorHex: v.colorHex,
      sku: v.sku,
      price: v.price,
      promoPrice: v.promoPrice ?? undefined,
      stokSiap: v.stokSiap,
      reserved: v.reserved,
      terjual: v.terjual,
      cacat: v.cacat,
      minimum: v.minimum,
    })),
    media: row.media.map((m) => ({
      id: m.id,
      url: m.url,
      type: m.type === "video" ? "video" : "image",
      altText: m.altText,
      variantId: m.variantId ?? undefined,
      sortOrder: m.sortOrder,
    })),
  };
}

export async function listProducts(): Promise<Product[]> {
  const rows = await getPublicProducts();
  return rows.map(toProductView);
}

export async function listFeaturedProducts(): Promise<Product[]> {
  const rows = await getFeaturedProducts();
  return rows.map(toProductView);
}

export async function findProduct(slug: string): Promise<Product | null> {
  const row = await getProductBySlug(slug);
  if (!row) return null;
  return toProductView(row);
}

export async function listRelated(slug: string): Promise<Product[]> {
  const row = await getProductBySlug(slug);
  if (!row) return [];
  const related = await getRelatedProducts(slug, row.collectionId);
  return related.map((r) => toProductView({ ...r, media: r.media, variants: r.variants }));
}

export async function listCollections(): Promise<Collection[]> {
  const rows = await getPublicCollections();
  if (rows.length === 0) return [];
  const grouped = await prisma.product.groupBy({
    by: ["collectionId"],
    where: { status: "PUBLISHED", collectionId: { in: rows.map((c) => c.id) } },
    _count: { _all: true },
  });
  const countMap = new Map(grouped.map((g) => [g.collectionId ?? "", g._count._all]));
  return rows.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    heroImage: c.heroImage,
    launchDate: c.launchDate?.toISOString(),
    status: c.status,
    productSlugs: Array.from({ length: countMap.get(c.id) ?? 0 }, (_, i) => `#${i}`),
  }));
}

export async function findCollection(slug: string): Promise<Collection | null> {
  const c = await getCollectionBySlug(slug);
  if (!c) return null;
  const products = await prisma.product.findMany({
    where: { collectionId: c.id, status: "PUBLISHED" },
    select: { slug: true },
  });
  return {
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    heroImage: c.heroImage,
    launchDate: c.launchDate?.toISOString(),
    status: c.status,
    productSlugs: products.map((p) => p.slug),
  };
}

export async function listCollectionProducts(slug: string): Promise<Product[]> {
  const rows = await getPublicProducts();
  return rows.filter((p) => p.collection?.slug === slug).map(toProductView);
}

export async function listCategories() {
  return getCategories();
}

export async function listReviews(productId: string): Promise<Review[]> {
  const rows = await getApprovedReviews(productId);
  return rows.map((r) => ({
    id: r.id,
    productSlug: "",
    userName: r.user.name,
    rating: r.rating,
    body: r.body,
    photos: Array.isArray(r.photos) ? (r.photos as string[]) : [],
    isApproved: r.isApproved,
    verified: true,
    createdAt: r.createdAt.toISOString(),
  }));
}

export async function loadContent() {
  return getContentMap();
}

export async function loadHeroSlides() {
  return getHeroSlides();
}

export async function loadRunningImages() {
  return getRunningImages();
}

export async function loadContentWithImages() {
  const blocks = await getContentBlocksWithImages();
  return Object.fromEntries(
    blocks.map((b) => [b.key, { title: b.title, body: b.body, imageUrl: b.imageUrl }]),
  );
}

export interface ContentBlockFull {
  key: string;
  title: string;
  body: string;
  imageUrl: string;
  layout: string;
}

/** Blok konten lengkap (termasuk layout) untuk bagian editorial (Bab 9). */
export async function loadContentBlocks(): Promise<Record<string, ContentBlockFull>> {
  const blocks = await prisma.contentBlock.findMany({ where: { status: "PUBLISHED" } });
  return Object.fromEntries(
    blocks.map((b) => [b.key, { key: b.key, title: b.title, body: b.body, imageUrl: b.imageUrl, layout: b.layout }]),
  );
}

export async function loadStoreSetting() {
  return getSetting<{
    name: string;
    address: string;
    whatsapp: string;
    email: string;
    instagram: string;
    tiktok: string;
  }>("store");
}

export async function loadShippingSetting() {
  return getSetting<Record<string, boolean>>("shipping");
}

export interface PickupSettingData {
  isActive: boolean;
  storeAddress: string;
  hours: string;
  instructions: string;
}

/** Pengaturan Ambil Sendiri di Toko (Bab 6 bagian D). */
export async function loadPickupSetting(): Promise<PickupSettingData> {
  const value = await getSetting<Partial<PickupSettingData>>("pickup");
  return {
    isActive: value?.isActive ?? false,
    storeAddress: value?.storeAddress ?? "",
    hours: value?.hours ?? "",
    instructions: value?.instructions ?? "",
  };
}

export function toBagView(
  item: { variantId: string; qty: number; selected: boolean; variant: { colorName: string; colorHex: string; sku: string; price: number; promoPrice: number | null; stokSiap: number; reserved: number; product: { name: string; slug: string } } },
): BagItemView {
  return {
    variantId: item.variantId,
    productSlug: item.variant.product.slug,
    productName: item.variant.product.name,
    colorName: item.variant.colorName,
    colorHex: item.variant.colorHex,
    sku: item.variant.sku,
    price: item.variant.price,
    promoPrice: item.variant.promoPrice ?? undefined,
    stokSiap: item.variant.stokSiap,
    reserved: item.variant.reserved,
    qty: item.qty,
    selected: item.selected,
  };
}

export type OrderRow = Awaited<ReturnType<typeof prisma.order.findFirst>>;
export type OrderWithRelations = NonNullable<
  Awaited<ReturnType<typeof prisma.order.findUnique>>
>;

export function toOrderView(order: {
  id: string;
  orderNumber: string;
  channel: OrderView["channel"];
  status: OrderView["status"];
  fulfillment?: OrderView["fulfillment"];
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  recipientName: string;
  whatsapp: string;
  city: string;
  province: string;
  courier: string | null;
  courierService: string | null;
  isDemo?: boolean;
  createdAt: Date;
  paymentDueAt: Date | null;
  paidAt: Date | null;
  items: { id: string; productName: string; colorName: string; sku: string; unitPrice: number; qty: number; lineTotal: number }[];
  events?: { id: string; status: string; label: string; note: string | null; courier: string | null; resi: string | null; createdAt: Date }[];
  shipment?: { resi: string | null; trackingStatus: string | null; courier: string; service: string } | null;
}): OrderView {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    channel: order.channel,
    status: order.status,
    fulfillment: order.fulfillment ?? "DELIVERY",
    subtotal: order.subtotal,
    discount: order.discount,
    shippingFee: order.shippingFee,
    total: order.total,
    recipientName: order.recipientName,
    whatsapp: order.whatsapp,
    city: order.city,
    province: order.province,
    courier: order.courier ?? undefined,
    courierService: order.courierService ?? undefined,
    resi: order.shipment?.resi ?? undefined,
    trackingStatus: order.shipment?.trackingStatus ?? undefined,
    isDemo: order.isDemo ?? false,
    createdAt: order.createdAt.toISOString(),
    paymentDueAt: order.paymentDueAt?.toISOString(),
    paidAt: order.paidAt?.toISOString(),
    events: order.events?.map((e) => ({
      id: e.id,
      status: e.status,
      label: e.label,
      note: e.note,
      courier: e.courier,
      resi: e.resi,
      createdAt: e.createdAt.toISOString(),
    })),
    items: order.items.map((i) => ({
      id: i.id,
      productName: i.productName,
      colorName: i.colorName,
      sku: i.sku,
      unitPrice: i.unitPrice,
      qty: i.qty,
      lineTotal: i.lineTotal,
    })),
  };
}

export function toAddressView(a: {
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
}): AddressView {
  return { ...a };
}

export function toVoucherView(v: {
  id: string;
  code: string;
  type: VoucherView["type"];
  value: number;
  minSpend: number;
  quota: number | null;
  usedCount: number;
  scope: VoucherView["scope"];
  startAt: Date;
  endAt: Date;
  isActive: boolean;
}): VoucherView {
  return {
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
  };
}

export function segmentOf(totalSpend: number, completedOrders: number): CustomerView["segment"] {
  if (totalSpend >= 2000000) return "VIP";
  if (completedOrders >= 2) return "Repeat";
  return "Baru";
}

export function toSessionUser(u: {
  id: string;
  username: string | null;
  name: string;
  email: string;
  image: string | null;
  role: SessionUser["role"];
}): SessionUser {
  return {
    id: u.id,
    username: u.username ?? "",
    name: u.name,
    email: u.email,
    role: u.role,
  };
}

export function toInventoryRow(row: {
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
}): InventoryRow {
  return { ...row };
}

export { effectivePrice };
