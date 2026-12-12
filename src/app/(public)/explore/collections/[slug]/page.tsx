import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExploreShell } from "@/components/layout/explore-sidebar";
import { ProductCard } from "@/components/ui/product-card";
import { MediaFrame } from "@/components/ui/photo-placeholder";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { StatusBadge } from "@/components/ui/badges";
import { findCollection, listCollectionProducts } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const collection = await findCollection(slug);
  if (!collection) return { title: "Koleksi tidak ditemukan" };
  const date = collection.launchDate
    ? new Date(collection.launchDate).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";
  return {
    title: collection.name,
    description: `${collection.description} Launching ${date}.`.trim(),
  };
}

export default async function CollectionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const collection = await findCollection(slug);
  if (!collection || collection.status === "DRAFT" || collection.status === "ARCHIVED") {
    notFound();
  }
  const items = await listCollectionProducts(slug);
  const comingSoon = collection.status === "COMING_SOON";

  return (
    <ExploreShell>
      <Breadcrumbs
        items={[
          { href: "/", label: "Home" },
          { href: "/explore", label: "Explore" },
          { href: "/explore/collections", label: "Collections" },
          { label: collection.name },
        ]}
      />

      <div className="grid gap-8 md:grid-cols-2">
        <MediaFrame
          url={collection.heroImage}
          alt={`Foto campaign koleksi ${collection.name}`}
          label="Foto campaign"
          ratio="portrait"
        />
        <div>
          <div className="flex items-center gap-3">
            <StatusBadge
              label={comingSoon ? "Coming Soon" : "Published"}
              tone={comingSoon ? "brand" : "success"}
            />
            {collection.launchDate ? (
              <span className="text-xs text-cocoa-500">
                Launching{" "}
                {new Date(collection.launchDate).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
            ) : null}
          </div>
          <h1 className="mt-3">{collection.name}</h1>
          <p className="measure mt-4 text-sm leading-relaxed text-cocoa-600">
            {collection.description}
          </p>
        </div>
      </div>

      <section className="mt-14" aria-labelledby="produk-koleksi">
        <h2 id="produk-koleksi" className="mb-6">Produk di Koleksi Ini</h2>
        {items.length === 0 ? (
          <div className="card px-6 py-12 text-center">
            <h3>Belum ada produk Published</h3>
            <p className="measure mx-auto mt-2 text-sm text-cocoa-600">
              Produk koleksi ini akan tampil setelah admin mempublishnya.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </ExploreShell>
  );
}
