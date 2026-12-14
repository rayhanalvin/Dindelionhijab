import Link from "next/link";
import type { Product } from "@/lib/types";
import { MediaFrame } from "@/components/ui/photo-placeholder";
import { StatusBadge } from "@/components/ui/badges";
import { discountPercent, effectivePrice, formatRupiah, stockAvailable } from "@/lib/format";

export function ProductCard({ product, variantId }: { product: Product; variantId?: string }) {
  const firstVariant = product.variants.find((variant) => variant.id === variantId) ?? product.variants[0];
  const media = product.media[0];
  const available = firstVariant
    ? stockAvailable(firstVariant.stokSiap, firstVariant.reserved)
    : 0;
  const comingSoon = product.status === "COMING_SOON";
  const price = firstVariant
    ? effectivePrice(firstVariant.price, firstVariant.promoPrice)
    : product.basePrice;
  const percent = firstVariant
    ? discountPercent(firstVariant.price, firstVariant.promoPrice)
    : null;

  return (
    <article className="group">
      <Link
        href={`/explore/produk/${product.slug}${firstVariant ? `?variant=${encodeURIComponent(firstVariant.id)}` : ""}`}
        className="block transition-transform duration-200 ease-out group-hover:-translate-y-0.5"
      >
        <div className="overflow-hidden rounded-[12px]">
          <div className="transition-transform duration-300 ease-out group-hover:scale-[1.03]">
            <MediaFrame
              url={media?.url ?? ""}
              alt={media?.altText ?? `Foto produk ${product.name}`}
              ratio="portrait"
              label="Foto produk"
            />
          </div>
        </div>
      </Link>
      <div className="mt-3 space-y-1">
        <div className="flex items-start justify-between gap-2">
          <Link
            href={`/explore/produk/${product.slug}${firstVariant ? `?variant=${encodeURIComponent(firstVariant.id)}` : ""}`}
            className="font-heading text-lg leading-snug text-cocoa-800 transition-colors hover:text-plum-700"
          >
            {product.name}
          </Link>
          {comingSoon ? (
            <StatusBadge label="Coming Soon" tone="brand" />
          ) : available === 0 ? (
            <StatusBadge label="Habis" tone="warning" />
          ) : null}
        </div>
        <p className="text-sm text-cocoa-500">
          {product.variants.length} warna tersedia
        </p>
        <p className="flex items-center gap-2 text-sm">
          <span className="font-medium text-cocoa-800">{formatRupiah(price)}</span>
          {percent ? (
            <>
              <span className="text-cocoa-300 line-through">
                {formatRupiah(firstVariant?.price ?? product.basePrice)}
              </span>
              <span className="text-xs font-medium text-plum-700">-{percent}%</span>
            </>
          ) : null}
        </p>
      </div>
    </article>
  );
}
