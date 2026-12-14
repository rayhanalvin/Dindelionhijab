import Link from "next/link";
import { Leaf, Ruler, ShieldCheck, Sparkles } from "lucide-react";
import { CampaignCarousel, type CarouselSlide } from "@/components/home/campaign-carousel";
import { RunningImage } from "@/components/home/running-image";
import { ProductCard } from "@/components/ui/product-card";
import { Section, SectionHeading } from "@/components/ui/section";
import { MediaFrame } from "@/components/ui/photo-placeholder";
import { EditorialSection } from "@/components/ui/editorial-section";
import { RatingStars } from "@/components/ui/badges";
import { SocialLinks } from "@/components/ui/social-links";
import {
  listFeaturedProducts,
  listCollections,
  loadContent,
  loadContentBlocks,
  loadHeroSlides,
  loadRunningImages,
  loadStoreSetting,
} from "@/lib/data";
import { resolveContacts } from "@/lib/contacts";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [featured, collections, content, blocks, slides, store, runningImages] = await Promise.all([
    listFeaturedProducts(),
    listCollections(),
    loadContent(),
    loadContentBlocks(),
    loadHeroSlides(),
    loadStoreSetting(),
    loadRunningImages(),
  ]);

  const publishedCollections = collections.filter((c) => c.status === "PUBLISHED");
  const customHomeBlocks = Object.values(blocks).filter((block) => block.key.startsWith("custom:home:"));

  const reviews = await prisma.review.findMany({
    where: { isApproved: true },
    include: { user: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: 3,
  });

  const colorRows = await prisma.variant.findMany({
    where: { product: { status: "PUBLISHED" } },
    select: { colorName: true, colorHex: true },
    distinct: ["colorName"],
  });
  const colorOptions = colorRows;

  const carousel: CarouselSlide[] = slides.map((s) => ({
    id: s.id,
    imageUrl: s.imageUrl,
    headline: s.headline,
    subheadline: s.subheadline,
    ctaLabel: s.ctaLabel,
    ctaUrl: s.ctaUrl,
    durationSec: s.durationSec,
  }));

  const advantages = [
    { icon: Leaf, title: "Viscose Modal", body: "Kain lembut dan adem yang jatuh ringan di wajah." },
    { icon: Ruler, title: "Ukuran Konsisten", body: "Ukuran 175 x 75 cm dijaga sama di setiap batch." },
    { icon: ShieldCheck, title: "Lewat Pemeriksaan", body: "Setiap unit diperiksa sebelum masuk stok jual." },
    { icon: Sparkles, title: "Warna Lembut", body: "Dusty Rose, Mocha Latte, dan Plum untuk harian." },
  ];

  return (
    <>
      <CampaignCarousel slides={carousel} />

      <RunningImage
        images={runningImages.map((img) => ({
          id: img.id,
          imageUrl: img.imageUrl,
          altText: img.altText,
          speedSec: img.speedSec,
        }))}
      />

      <Section id="featured" tint="cream">
        <SectionHeading
          eyebrow="Pilihan Kami"
          title="Produk Unggulan"
          body="Pashmina viscose modal yang paling sering dipilih pelanggan."
          action={{ href: "/explore", label: "Lihat semua produk" }}
        />
        {featured.length === 0 ? (
          <div className="card px-6 py-12 text-center">
            <h3>Belum ada produk unggulan</h3>
            <p className="measure mx-auto mt-2 text-sm text-cocoa-600">
              Admin dapat menandai produk unggulan dari menu Products.
            </p>
            <Link href="/explore" className="btn btn-primary mt-5">
              Lihat Koleksi
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </Section>

      <Section id="collections" tint="white">
        <SectionHeading
          eyebrow="Collections"
          title="Koleksi Terbaru"
          body="Setiap koleksi punya cerita dan tanggal launching sendiri."
          action={{ href: "/explore/collections", label: "Lihat semua koleksi" }}
        />
        <div className="grid gap-6 md:grid-cols-2">
          {publishedCollections.map((collection, i) => (
            <article key={collection.id} className={`group ${i === 0 ? "md:row-span-2" : ""}`}>
              <Link href={`/explore/collections/${collection.slug}`} className="block">
                <MediaFrame
                  url={collection.heroImage}
                  alt={`Foto campaign koleksi ${collection.name}`}
                  label="Foto campaign"
                  ratio={i === 0 ? "portrait" : "wide"}
                />
              </Link>
              <div className="mt-4">
                <h3>
                  <Link href={`/explore/collections/${collection.slug}`} className="transition-colors hover:text-plum-700">
                    {collection.name}
                  </Link>
                </h3>
                <p className="measure mt-1 text-sm text-cocoa-600">{collection.description}</p>
                <p className="mt-2 text-xs text-cocoa-500">
                  {collection.productSlugs.length} produk
                  {collection.launchDate
                    ? `, launching ${new Date(collection.launchDate).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}`
                    : ""}
                </p>
              </div>
            </article>
          ))}
        </div>
      </Section>

      <Section id="warna" tint="blush">
        <SectionHeading
          eyebrow="Pilihan Warna"
          title="Warna untuk Setiap Hari"
          body="Warna diambil dari varian produk Published yang tersedia."
        />
        {colorOptions.length === 0 ? (
          <p className="text-sm text-cocoa-600">Belum ada warna tersedia.</p>
        ) : (
          <div className="flex flex-wrap gap-4">
            {colorOptions.map((color) => (
              <div key={color.colorName} className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="h-10 w-10 rounded-full border border-plum-200"
                  style={{ backgroundColor: color.colorHex }}
                />
                <span className="text-sm text-cocoa-600">{color.colorName}</span>
              </div>
            ))}
          </div>
        )}
      </Section>

      <Section id="keunggulan" tint="cream">
        <SectionHeading eyebrow="Keunggulan" title="Kenapa Dindelion Hijab" body="Empat hal yang kami jaga di setiap produk." />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {advantages.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="card p-6">
                <Icon aria-hidden="true" size={22} className="text-plum-600" />
                <h3 className="mt-3 text-lg">{item.title}</h3>
                <p className="mt-1 text-sm text-cocoa-600">{item.body}</p>
              </div>
            );
          })}
        </div>
      </Section>

      <Section id="material" tint="white">
        <EditorialSection
          imageUrl={blocks.material?.imageUrl ?? ""}
          imageAlt="Detail material pashmina viscose modal"
          imageLabel="Foto material"
          ratio="wide"
          layout={blocks.material?.layout ?? "image-left"}
          index={0}
          eyebrow="Detail Material"
          title={blocks.material?.title || "Viscose Modal yang Jatuh Lembut"}
          body={blocks.material?.body ?? content.material ?? ""}
        />
      </Section>

      {customHomeBlocks.map((block, index) => (
        <Section key={block.key} id={block.key.replace(/[^a-zA-Z0-9]+/g, "-")} tint={index % 2 === 0 ? "white" : "blush"}>
          <EditorialSection
            imageUrl={block.imageUrl}
            imageAlt={block.title}
            imageLabel="Foto konten"
            ratio="wide"
            layout={block.layout}
            index={index}
            eyebrow="Konten Pilihan"
            title={block.title}
            body={block.body}
          />
        </Section>
      ))}

      <Section id="style" tint="blush">
        <SectionHeading
          eyebrow="Style Inspiration"
          title="Inspirasi Gaya Harian"
          body="Ide padu padan dari koleksi kami."
          action={{ href: "/explore/style-guide", label: "Buka Style Guide" }}
        />
        <div className="grid gap-6 md:grid-cols-3">
          {parseInspiration(content.styleInspiration).map((item) => (
            <article key={item.title} className="card overflow-hidden">
              <MediaFrame url="" alt={`Foto gaya ${item.title}`} label="Foto gaya" ratio="portrait" className="rounded-b-none" />
              <div className="p-5">
                <h3 className="text-lg">{item.title}</h3>
                <p className="mt-1 text-sm text-cocoa-600">{item.body}</p>
                <Link href="/explore/style-guide" className="link-underline mt-3 inline-block text-sm font-medium">
                  Shop the Look
                </Link>
              </div>
            </article>
          ))}
        </div>
      </Section>

      <Section id="review" tint="cream">
        <SectionHeading eyebrow="Review" title="Kata Pelanggan" body="Ulasan yang tampil sudah disetujui admin." />
        {reviews.length === 0 ? (
          <div className="card px-6 py-10 text-center text-sm text-cocoa-600">
            Belum ada ulasan yang disetujui.
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {reviews.map((review) => (
              <blockquote key={review.id} className="card p-6">
                <RatingStars value={review.rating} />
                <p className="mt-3 text-sm text-cocoa-600">{review.body}</p>
                <footer className="mt-4 text-xs text-cocoa-500">
                  {review.user.name} - pembelian terverifikasi
                </footer>
              </blockquote>
            ))}
          </div>
        )}
      </Section>

      <Section id="brand-story" tint="white">
        <EditorialSection
          imageUrl={blocks.brandStory?.imageUrl ?? ""}
          imageAlt="Foto brand Dindelion Hijab"
          imageLabel="Foto brand"
          ratio="wide"
          layout={blocks.brandStory?.layout ?? "image-right"}
          index={1}
          eyebrow="Brand Story"
          title={blocks.brandStory?.title || "Tentang Dindelion Hijab"}
          body={blocks.brandStory?.body ?? content.brandStory ?? ""}
          action={
            <Link href="/tentang-kami" className="btn btn-secondary">
              Baca selengkapnya
            </Link>
          }
        />
      </Section>

      <Section id="media-sosial" tint="plum">
        <div className="flex flex-col items-center gap-4 text-center">
          <p className="text-xs font-medium tracking-[0.2em] text-plum-200 uppercase">Media Sosial</p>
          <h2 className="text-cream">Ikuti Keseharian Kami</h2>
          <p className="measure text-sm text-plum-100">
            Lihat koleksi terbaru, tutorial, dan gaya harian di Instagram dan TikTok @dindelionhijab.
          </p>
          <SocialLinks contacts={resolveContacts(store)} variant="button" className="justify-center" />
        </div>
      </Section>
    </>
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
