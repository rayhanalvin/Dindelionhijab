import type { MetadataRoute } from "next";
import { products, collections } from "@/lib/test-data";
import { appBaseUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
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

  const productRoutes = products
    .filter((p) => p.status === "PUBLISHED")
    .map((p) => ({
      url: `${base}/explore/produk/${p.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));

  const collectionRoutes = collections
    .filter((c) => c.status === "PUBLISHED")
    .map((c) => ({
      url: `${base}/explore/collections/${c.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    }));

  return [...staticRoutes, ...productRoutes, ...collectionRoutes];
}
