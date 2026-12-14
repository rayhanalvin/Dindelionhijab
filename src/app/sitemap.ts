import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { appBaseUrl } from "@/lib/site";

/**
 * Sitemap dari data produk dan koleksi Published di database, sehingga selalu
 * selaras dengan konten aktual (Bab 8, SEO).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = appBaseUrl();
  const now = new Date();

  const staticRoutes = [
    "",
    "/tentang-kami",
    "/explore",
    "/explore/collections",
    "/explore/style-guide",
    "/customer-care",
  ].map((path) => ({
    url: `${base}${path}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.7,
  }));

  const productRoutes = await prisma.product
    .findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } })
    .then((rows) =>
      rows.map((p) => ({
        url: `${base}/explore/produk/${p.slug}`,
        lastModified: p.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      })),
    )
    .catch((error) => {
      console.error("[sitemap] gagal memuat produk", error);
      return [] as MetadataRoute.Sitemap;
    });

  const collectionRoutes = await prisma.collection
    .findMany({ where: { status: "PUBLISHED" }, select: { slug: true } })
    .then((rows) =>
      rows.map((c) => ({
        url: `${base}/explore/collections/${c.slug}`,
        lastModified: now,
        changeFrequency: "weekly" as const,
        priority: 0.6,
      })),
    )
    .catch((error) => {
      console.error("[sitemap] gagal memuat koleksi", error);
      return [] as MetadataRoute.Sitemap;
    });

  return [...staticRoutes, ...productRoutes, ...collectionRoutes];
}
