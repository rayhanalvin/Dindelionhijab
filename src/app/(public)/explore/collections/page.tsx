import type { Metadata } from "next";
import Link from "next/link";
import { ExploreShell } from "@/components/layout/explore-sidebar";
import { MediaFrame } from "@/components/ui/photo-placeholder";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { StatusBadge } from "@/components/ui/badges";
import { listCollections } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Collections",
  description:
    "Daftar koleksi Dindelion Hijab beserta tanggal launching dan produk terkait.",
};

export default async function CollectionsPage() {
  const collections = await listCollections();

  return (
    <ExploreShell>
      <Breadcrumbs
        items={[
          { href: "/", label: "Home" },
          { href: "/explore", label: "Explore" },
          { label: "Collections" },
        ]}
      />
      <h1 className="mb-2 text-3xl md:text-[2.75rem]">Collections</h1>
      <p className="measure mb-8 text-sm text-cocoa-600">
        Setiap koleksi punya cerita, foto campaign, dan tanggal launching.
      </p>

      {collections.length === 0 ? (
        <div className="card px-6 py-12 text-center">
          <h3>Belum ada koleksi</h3>
        </div>
      ) : (
        <div className="grid gap-8 md:grid-cols-2">
          {collections.map((collection) => {
            const comingSoon = collection.status === "COMING_SOON";
            return (
              <article key={collection.id} className="group">
                <Link href={`/explore/collections/${collection.slug}`} className="block overflow-hidden rounded-[12px]">
                  <div className="transition-transform duration-300 ease-out group-hover:scale-[1.03]">
                    <MediaFrame
                      url={collection.heroImage}
                      alt={`Foto campaign koleksi ${collection.name}`}
                      label="Foto campaign"
                      ratio="wide"
                    />
                  </div>
                </Link>
                <div className="mt-4 flex items-start justify-between gap-3">
                  <h2 className="text-2xl">
                    <Link
                      href={`/explore/collections/${collection.slug}`}
                      className="transition-colors hover:text-plum-700"
                    >
                      {collection.name}
                    </Link>
                  </h2>
                  {comingSoon ? <StatusBadge label="Coming Soon" tone="brand" /> : null}
                </div>
                <p className="measure mt-2 text-sm text-cocoa-600">{collection.description}</p>
                <p className="mt-2 text-xs text-cocoa-500">
                  {collection.productSlugs.length} produk Published
                  {collection.launchDate
                    ? `, launching ${new Date(collection.launchDate).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}`
                    : ""}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </ExploreShell>
  );
}
