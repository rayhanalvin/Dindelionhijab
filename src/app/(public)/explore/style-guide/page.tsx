import type { Metadata } from "next";
import Link from "next/link";
import { ExploreShell } from "@/components/layout/explore-sidebar";
import { MediaFrame } from "@/components/ui/photo-placeholder";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { loadContent } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Style Guide",
  description:
    "Inspirasi OOTD, tutorial hijab, rekomendasi warna dan outfit, serta Shop the Look dari Dindelion Hijab.",
};

export default async function StyleGuidePage() {
  const content = await loadContent();
  const inspiration = parseInspiration(content.styleInspiration);

  const shopLook = [
    { slug: "pashmina-viscose-modal-dusty-rose-uji", label: "Pashmina Viscose Modal (uji)" },
    { slug: "pashmina-viscose-modal-mocha-latte-uji", label: "Pashmina Viscose Modal Mocha (uji)" },
    { slug: "hijab-instan-dusty-rose-uji", label: "Hijab Instan Dusty Rose (uji)" },
  ];

  return (
    <ExploreShell>
      <Breadcrumbs
        items={[
          { href: "/", label: "Home" },
          { href: "/explore", label: "Explore" },
          { label: "Style Guide" },
        ]}
      />
      <h1 className="mb-2 text-3xl md:text-[2.75rem]">Style Guide</h1>
      <p className="measure mb-8 text-sm text-cocoa-600">
        Inspirasi gaya harian, tutorial hijab, dan rekomendasi warna. Setiap
        inspirasi menautkan produk lewat Shop the Look.
      </p>

      <div className="card mb-10 p-6">
        <h2 className="text-xl">Rekomendasi Warna dan Outfit</h2>
        <p className="measure mt-2 text-sm text-cocoa-600">{content.material ?? ""}</p>
        <p className="measure mt-2 text-sm text-cocoa-600">
          Padukan Dusty Rose dengan warna netral, atau Plum untuk kesan hangat.
        </p>
      </div>

      <div className="space-y-12">
        {inspiration.map((item, index) => (
          <article key={item.title} className="grid items-center gap-8 md:grid-cols-2">
            <div className={index % 2 === 1 ? "md:order-2" : ""}>
              <MediaFrame url="" alt={`Foto inspirasi ${item.title}`} label="Foto gaya" ratio="wide" />
            </div>
            <div className={index % 2 === 1 ? "md:order-1" : ""}>
              <p className="mb-2 text-xs font-medium tracking-[0.2em] text-mauve uppercase">Inspirasi</p>
              <h2 className="text-2xl">{item.title}</h2>
              <p className="measure mt-3 text-sm leading-relaxed text-cocoa-600">{item.body}</p>
              <div className="mt-5">
                <p className="label">Shop the Look</p>
                <ul className="flex flex-wrap gap-3">
                  {shopLook.map((product) => (
                    <li key={product.slug}>
                      <Link
                        href={`/explore/produk/${product.slug}`}
                        className="rounded-full border border-mauve px-3 py-1.5 text-sm text-cocoa-600 transition-colors hover:border-plum-600 hover:bg-plum-50 hover:text-plum-700"
                      >
                        {product.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </article>
        ))}
      </div>
    </ExploreShell>
  );
}

function parseInspiration(raw: string | undefined) {
  if (!raw) return [];
  return raw
    .split("||")
    .map((entry) => {
      const [title, body] = entry.split("|");
      return { title: title?.trim() ?? "", body: body?.trim() ?? "" };
    })
    .filter((item) => item.title);
}
