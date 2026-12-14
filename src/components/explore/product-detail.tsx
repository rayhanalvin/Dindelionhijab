"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, Minus, Plus, ShoppingBag, Play } from "lucide-react";
import type { Product } from "@/lib/types";
import { MediaFrame } from "@/components/ui/photo-placeholder";
import { RatingStars, StatusBadge } from "@/components/ui/badges";
import { showToast } from "@/components/ui/toast";
import { useSession } from "@/lib/session";
import { useBag } from "@/lib/bag";
import { discountPercent, effectivePrice, formatRupiah, stockAvailable } from "@/lib/format";

export function ProductDetail({
  product,
  reviews,
  initialVariantId,
}: {
  product: Product;
  reviews: { rating: number; count: number };
  initialVariantId?: string;
}) {
  const { user } = useSession();
  const { addItem } = useBag();
  const [variantId, setVariantId] = useState(
    product.variants.some((variant) => variant.id === initialVariantId)
      ? initialVariantId ?? ""
      : product.variants[0]?.id ?? "",
  );
  const [qty, setQty] = useState(1);
  const [mediaIndex, setMediaIndex] = useState(0);
  const [waitlistBusy, setWaitlistBusy] = useState(false);

  const variant = useMemo(
    () => product.variants.find((v) => v.id === variantId) ?? product.variants[0],
    [product.variants, variantId],
  );

  const variantMedia = useMemo(() => {
    const specific = product.media.filter((m) => m.variantId === variant?.id);
    return specific.length > 0 ? specific : product.media;
  }, [product.media, variant]);

  if (!variant) return null;

  const available = stockAvailable(variant.stokSiap, variant.reserved);
  const price = effectivePrice(variant.price, variant.promoPrice);
  const percent = discountPercent(variant.price, variant.promoPrice);
  const comingSoon = product.status === "COMING_SOON";
  const currentMedia = variantMedia[mediaIndex] ?? variantMedia[0];
  const isVideo = currentMedia?.type === "video";

  function addToBag() {
    if (!user) {
      showToast("Masuk dulu untuk menambahkan produk ke tas belanja.", "info");
      return;
    }
    if (!variant) return;
    void addItem(variant.id, qty);
    showToast("Produk ditambahkan ke tas belanja.");
  }

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <div>
        <div className="overflow-hidden rounded-[12px]">
          {currentMedia && !isVideo ? (
            currentMedia.url ? (
              currentMedia.url.startsWith("data:") ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={currentMedia.url}
                  alt={currentMedia.altText}
                  className="aspect-[4/5] w-full object-cover"
                />
              ) : (
                <Image
                  src={currentMedia.url}
                  alt={currentMedia.altText}
                  width={900}
                  height={1125}
                  className="aspect-[4/5] w-full object-cover"
                />
              )
            ) : (
              <MediaFrame
                url=""
                alt={currentMedia.altText}
                ratio="portrait"
                label="Foto produk"
              />
            )
          ) : (
            <div className="flex aspect-[4/5] w-full flex-col items-center justify-center gap-2 rounded-[12px] bg-rose-blush text-plum-700">
              <Play aria-hidden="true" size={32} />
              <span className="text-xs font-medium tracking-wide uppercase">
                Video produk
              </span>
            </div>
          )}
        </div>
        <div className="mt-3 flex gap-3 overflow-x-auto">
          {variantMedia.map((m, i) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMediaIndex(i)}
              aria-label={`Lihat media ${i + 1}`}
              aria-pressed={i === mediaIndex}
              className={`shrink-0 rounded-[12px] border p-0.5 transition-colors ${
                i === mediaIndex ? "border-plum-600" : "border-transparent"
              }`}
            >
              {m.type === "video" ? (
                <span className="flex h-20 w-16 items-center justify-center rounded-[10px] bg-rose-blush text-plum-700">
                  <Play aria-hidden="true" size={18} />
                </span>
              ) : m.url ? (
                m.url.startsWith("data:") ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={m.url} alt={m.altText} className="h-20 w-16 rounded-[10px] object-cover" />
                ) : (
                  <Image
                    src={m.url}
                    alt={m.altText}
                    width={80}
                    height={100}
                    className="h-20 w-16 rounded-[10px] object-cover"
                  />
                )
              ) : (
                <span className="flex h-20 w-16 items-center justify-center rounded-[10px] bg-rose-blush text-[9px] text-plum-700">
                  Foto
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2">
          <StatusBadge
            label={comingSoon ? "Coming Soon" : available === 0 ? "Habis" : "Tersedia"}
            tone={comingSoon ? "brand" : available === 0 ? "warning" : "success"}
          />
          <span className="text-xs text-cocoa-500">SKU {variant.sku}</span>
        </div>
        <h1 className="mt-3">{product.name}</h1>
        <div className="mt-2">
          <RatingStars value={reviews.rating} count={reviews.count} />
        </div>

        <p className="mt-4 flex items-center gap-3">
          <span className="font-heading text-3xl text-cocoa-800">
            {formatRupiah(price)}
          </span>
          {percent ? (
            <>
              <span className="text-cocoa-300 line-through">
                {formatRupiah(variant.price)}
              </span>
              <span className="text-sm font-medium text-plum-700">-{percent}%</span>
            </>
          ) : null}
        </p>

        <p className="measure mt-4 text-sm leading-relaxed text-cocoa-600">
          {product.description}
        </p>

        <fieldset className="mt-6">
          <legend className="label">Warna: {variant.colorName}</legend>
          <div className="flex flex-wrap gap-3">
            {product.variants.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => {
                  setVariantId(v.id);
                  setMediaIndex(0);
                }}
                aria-pressed={v.id === variant.id}
                aria-label={`Warna ${v.colorName}`}
                className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-colors ${
                  v.id === variant.id
                    ? "border-plum-600 bg-plum-50 text-plum-700"
                    : "border-mauve text-cocoa-600 hover:border-plum-400"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="h-4 w-4 rounded-full border border-plum-200"
                  style={{ backgroundColor: v.colorHex }}
                />
                {v.colorName}
              </button>
            ))}
          </div>
        </fieldset>

        <p className="mt-4 text-sm text-cocoa-600">
          Stok tersedia:{" "}
          <span className={available === 0 ? "text-[#a83b3b]" : "text-cocoa-800"}>
            {available} unit
          </span>
        </p>

        {comingSoon ? (
          <div className="mt-6 rounded-[12px] border border-plum-200 bg-plum-50 p-4">
            <p className="text-sm text-cocoa-600">
              Produk ini belum tersedia. Masuk waitlist untuk kabar restock.
            </p>
            <button
              type="button"
              disabled={waitlistBusy}
              onClick={async () => {
                if (!user?.email) {
                  showToast("Masuk dulu untuk bergabung ke waitlist.", "info");
                  return;
                }
                setWaitlistBusy(true);
                const res = await fetch("/api/waitlist", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ email: user.email, variantId: variant.id }),
                });
                const data = (await res.json()) as { ok: boolean; message?: string };
                setWaitlistBusy(false);
                showToast(data.ok ? "Kamu masuk daftar waitlist. Kami kabari saat restock." : (data.message ?? "Gagal masuk waitlist."), data.ok ? "success" : "error");
              }}
              className="btn btn-primary mt-3"
            >
              {waitlistBusy ? "Menyimpan..." : "Masuk Waitlist"}
            </button>
          </div>
        ) : (
          <>
            <div className="mt-6 flex items-center gap-4">
              <span className="label !mb-0">Jumlah</span>
              <div className="flex items-center rounded-[8px] border border-mauve">
                <button
                  type="button"
                  onClick={() => setQty((v) => Math.max(1, v - 1))}
                  aria-label="Kurangi jumlah"
                  className="p-3 text-cocoa-600 transition-colors hover:bg-plum-50"
                >
                  <Minus aria-hidden="true" size={16} />
                </button>
                <span aria-live="polite" className="w-10 text-center text-sm">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQty((v) => {
                      const max = Math.max(1, available);
                      if (v + 1 > max) {
                        showToast(`Jumlah dibatasi ke stok tersedia: ${max} unit.`, "info");
                        return max;
                      }
                      return v + 1;
                    })
                  }
                  aria-label="Tambah jumlah"
                  className="p-3 text-cocoa-600 transition-colors hover:bg-plum-50"
                >
                  <Plus aria-hidden="true" size={16} />
                </button>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={addToBag}
                disabled={available === 0}
                className="btn btn-secondary flex-1"
              >
                <ShoppingBag aria-hidden="true" size={18} />
                Tambah ke Tas
              </button>
              <button
                type="button"
                onClick={addToBag}
                disabled={available === 0}
                className="btn btn-primary flex-1"
              >
                Beli Sekarang
              </button>
              <button
                type="button"
                onClick={() =>
                  user
                    ? showToast("Produk disimpan ke Wishlist.")
                    : showToast("Masuk dulu untuk menyimpan ke Wishlist.", "info")
                }
                aria-label="Simpan ke Wishlist"
                className="btn btn-ghost border border-mauve"
              >
                <Heart aria-hidden="true" size={18} />
              </button>
            </div>
            {available === 0 ? (
              <p className="mt-2 text-sm text-[#a83b3b]">
                Stok warna ini habis. Pilih warna lain atau masuk waitlist.
              </p>
            ) : null}
          </>
        )}

        <dl className="mt-8 divide-y divide-plum-100 border-y border-plum-100 text-sm">
          {[
            ["Material", product.material],
            ["Ukuran", product.size],
            ["Tekstur", product.texture],
            ["Draping", product.draping],
            ["Finishing", product.finishing],
            ["Care Instructions", product.careInstructions],
            ["Packaging", product.packaging],
          ].map(([label, value]) => (
            <div key={label} className="grid grid-cols-[130px_1fr] gap-4 py-3">
              <dt className="text-cocoa-500">{label}</dt>
              <dd className="text-cocoa-600">{value}</dd>
            </div>
          ))}
        </dl>

        {comingSoon ? (
          <p className="mt-4 text-sm">
            <Link href="/explore" className="link-underline">
              Lihat produk lain di Explore
            </Link>
          </p>
        ) : null}
      </div>
    </div>
  );
}
