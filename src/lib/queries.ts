import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

const productInclude = {
  variants: true,
  media: { orderBy: { sortOrder: "asc" } },
  category: true,
  collection: true,
} satisfies Prisma.ProductInclude;

export type ProductWithRelations = Prisma.ProductGetPayload<{
  include: typeof productInclude;
}>;

/** Produk Published saja untuk katalog publik (Bab 6 bagian H). */
export async function getPublicProducts() {
  return prisma.product.findMany({
    where: { status: { in: ["PUBLISHED", "COMING_SOON"] } },
    include: productInclude,
    orderBy: { createdAt: "desc" },
  });
}

export async function getFeaturedProducts() {
  return prisma.product.findMany({
    where: { status: "PUBLISHED", isFeatured: true },
    include: productInclude,
    orderBy: { createdAt: "desc" },
  });
}

export async function getProductBySlug(slug: string) {
  return prisma.product.findUnique({
    where: { slug },
    include: productInclude,
  });
}

export async function getRelatedProducts(slug: string, collectionId: string | null) {
  if (collectionId) {
    const same = await prisma.product.findMany({
      where: { status: "PUBLISHED", collectionId, slug: { not: slug } },
      include: productInclude,
      take: 3,
    });
    if (same.length > 0) return same;
  }
  return prisma.product.findMany({
    where: { status: "PUBLISHED", slug: { not: slug } },
    include: productInclude,
    take: 3,
    orderBy: { createdAt: "desc" },
  });
}

export async function getCategories() {
  return prisma.category.findMany({ orderBy: { name: "asc" } });
}

export async function getPublicCollections() {
  return prisma.collection.findMany({
    where: { status: { in: ["PUBLISHED", "COMING_SOON"] } },
    orderBy: { launchDate: "desc" },
  });
}

export async function getCollectionBySlug(slug: string) {
  return prisma.collection.findUnique({ where: { slug } });
}

export async function getApprovedReviews(productId: string) {
  return prisma.review.findMany({
    where: { productId, isApproved: true },
    include: { user: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  });
}

/** Konten CMS yang Published dan sudah lewat jadwal publikasi (Bab 6 bagian AB). */
export async function getContentBlocks() {
  return prisma.contentBlock.findMany({
    where: {
      status: "PUBLISHED",
      OR: [{ publishAt: null }, { publishAt: { lte: new Date() } }],
    },
  });
}

export async function getHeroSlides() {
  return prisma.heroSlide.findMany({
    where: {
      status: "PUBLISHED",
      OR: [{ publishAt: null }, { publishAt: { lte: new Date() } }],
    },
    orderBy: { sortOrder: "asc" },
    take: 6,
  });
}

export async function getRunningImages() {
  return prisma.runningImage.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { sortOrder: "asc" },
  });
}

export async function getContentBlocksWithImages() {
  return prisma.contentBlock.findMany({
    where: {
      status: "PUBLISHED",
      OR: [{ publishAt: null }, { publishAt: { lte: new Date() } }],
    },
  });
}

export async function getContentMap(): Promise<Record<string, string>> {
  const blocks = await getContentBlocks();
  return Object.fromEntries(blocks.map((b) => [b.key, b.body]));
}

export async function getSetting<T = unknown>(key: string): Promise<T | null> {
  const row = await prisma.siteSetting.findUnique({ where: { key } });
  return (row?.value as T) ?? null;
}

export async function setSetting(key: string, value: Prisma.InputJsonValue) {
  await prisma.siteSetting.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  });
}
