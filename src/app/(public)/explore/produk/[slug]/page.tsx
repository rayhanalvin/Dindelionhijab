import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ProductDetail } from "@/components/explore/product-detail";
import { ExploreShell } from "@/components/layout/explore-sidebar";
import { ProductCard } from "@/components/ui/product-card";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { SectionHeading } from "@/components/ui/section";
import { RatingStars } from "@/components/ui/badges";
import { findProduct, listRelated, listReviews } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await findProduct(slug);
  if (!product) return { title: "Produk tidak ditemukan" };
  const color = product.variants[0]?.colorName ?? "";
  return {
    title: `${product.name} ${color}`.trim(),
    description: `${product.material}, ukuran ${product.size}. ${product.seoDescription ?? ""}`.trim(),
  };
}

export default async function ProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ variant?: string }>;
}) {
  const { slug } = await params;
  const { variant } = await searchParams;
  const product = await findProduct(slug);
  if (!product || product.status === "DRAFT" || product.status === "ARCHIVED") {
    notFound();
  }

  const [reviews, related] = await Promise.all([
    listReviews(product.id),
    listRelated(slug),
  ]);
  const rating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

  return (
    <ExploreShell>
      <Breadcrumbs
        items={[
          { href: "/", label: "Home" },
          { href: "/explore", label: "Explore" },
          { label: product.name },
        ]}
      />
      <ProductDetail
        product={product}
        reviews={{ rating, count: reviews.length }}
        initialVariantId={variant}
      />

      <section className="mt-16" aria-labelledby="ulasan">
        <h2 id="ulasan" className="sr-only">Ulasan Pembeli</h2>
        <SectionHeading
          eyebrow="Review"
          title="Ulasan Pembeli"
          body="Ulasan yang tampil berasal dari pembelian terverifikasi."
        />
        {reviews.length === 0 ? (
          <div className="card px-6 py-10 text-center">
            <h3>Belum ada ulasan</h3>
            <p className="measure mx-auto mt-2 text-sm text-cocoa-600">
              Ulasan tampil setelah pelanggan menyelesaikan pesanan dan ulasan
              disetujui admin.
            </p>
          </div>
        ) : (
          <ul className="grid gap-6 md:grid-cols-2">
            {reviews.map((review) => (
              <li key={review.id} className="card p-6">
                <RatingStars value={review.rating} />
                <p className="mt-3 text-sm text-cocoa-600">{review.body}</p>
                <p className="mt-4 text-xs text-cocoa-500">
                  {review.userName}
                  {review.verified ? " - pembelian terverifikasi" : ""}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-16" aria-labelledby="terkait">
        <h2 id="terkait" className="sr-only">Produk Terkait</h2>
        <SectionHeading
          eyebrow="Related"
          title="Produk Terkait"
          action={{ href: "/explore", label: "Lihat semua" }}
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      <p className="mt-10">
        <Link href="/explore" className="link-underline text-sm">
          Kembali ke Explore
        </Link>
      </p>
    </ExploreShell>
  );
}
