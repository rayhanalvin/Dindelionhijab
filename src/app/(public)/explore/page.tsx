import type { Metadata } from "next";
import { ExploreShell } from "@/components/layout/explore-sidebar";
import { CatalogBrowser } from "@/components/explore/catalog-browser";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { listProducts, listCategories, listCollections } from "@/lib/data";
import { expireUnpaidOrders } from "@/lib/order-status";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Katalog Pashmina Viscose Modal",
  description:
    "Filter warna, koleksi, kategori, rentang harga, dan ketersediaan stok pashmina viscose modal Dindelion Hijab.",
};

export default async function ExplorePage() {
  await expireUnpaidOrders();
  const [products, categories, collections] = await Promise.all([
    listProducts(),
    listCategories(),
    listCollections(),
  ]);

  return (
    <>
      <div className="wrap pt-8">
        <Breadcrumbs items={[{ href: "/", label: "Home" }, { label: "Explore" }]} />
      </div>
      <ExploreShell>
        <h1 className="mb-2 text-3xl md:text-[2.75rem]">Explore</h1>
        <p className="measure mb-6 text-sm text-cocoa-600">
          Cari pashmina viscose modal sesuai warna, koleksi, kategori, harga, dan
          ketersediaan stok.
        </p>
        <CatalogBrowser
          products={products}
          categories={categories}
          collections={collections}
        />
      </ExploreShell>
    </>
  );
}
