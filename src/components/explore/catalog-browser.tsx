"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { Category, Collection, Product, ProductStatus } from "@/lib/types";
import { ProductCard } from "@/components/ui/product-card";
import { effectivePrice, stockAvailable } from "@/lib/format";

type SortKey = "terbaru" | "termurah" | "termahal" | "nama";

const sortOptions: { value: SortKey; label: string }[] = [
  { value: "terbaru", label: "Terbaru" },
  { value: "termurah", label: "Harga terendah" },
  { value: "termahal", label: "Harga tertinggi" },
  { value: "nama", label: "Nama A sampai Z" },
];

const statusAllowed: ProductStatus[] = ["PUBLISHED", "COMING_SOON"];

export function CatalogBrowser({
  products,
  categories,
  collections,
}: {
  products: Product[];
  categories: Category[];
  collections: Collection[];
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [collection, setCollection] = useState("all");
  const [color, setColor] = useState("all");
  const [maxPrice, setMaxPrice] = useState(300000);
  const [stockOnly, setStockOnly] = useState(false);
  const [sort, setSort] = useState<SortKey>("terbaru");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const colors = useMemo(() => {
    const set = new Map<string, string>();
    products.forEach((p) =>
      p.variants.forEach((v) => set.set(v.colorName, v.colorHex)),
    );
    return Array.from(set, ([name, hex]) => ({ name, hex }));
  }, [products]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = products.filter((p) => statusAllowed.includes(p.status));

    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.code.toLowerCase().includes(q) ||
          p.variants.some((v) => v.colorName.toLowerCase().includes(q)),
      );
    }
    if (category !== "all") list = list.filter((p) => p.categorySlug === category);
    if (collection !== "all") list = list.filter((p) => p.collectionSlug === collection);
    list = list.filter((p) =>
      p.variants.some((variant) => {
        if (color !== "all" && variant.colorName !== color) return false;
        if (stockOnly && stockAvailable(variant.stokSiap, variant.reserved) <= 0) return false;
        const price = effectivePrice(variant.price, variant.promoPrice);
        return price <= maxPrice;
      }),
    );

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sort === "termurah") {
        const minPrice = (p: Product) => Math.min(...p.variants.map((v) => effectivePrice(v.price, v.promoPrice)));
        return minPrice(a) - minPrice(b);
      }
      if (sort === "termahal") {
        const maxPriceValue = (p: Product) => Math.max(...p.variants.map((v) => effectivePrice(v.price, v.promoPrice)));
        return maxPriceValue(b) - maxPriceValue(a);
      }
      if (sort === "nama") return a.name.localeCompare(b.name, "id");
      return b.code.localeCompare(a.code);
    });
    return sorted;
  }, [products, query, category, collection, color, maxPrice, stockOnly, sort]);

  const hasFilter =
    query !== "" ||
    category !== "all" ||
    collection !== "all" ||
    color !== "all" ||
    maxPrice !== 300000 ||
    stockOnly;

  function reset() {
    setQuery("");
    setCategory("all");
    setCollection("all");
    setColor("all");
    setMaxPrice(300000);
    setStockOnly(false);
    setSort("terbaru");
  }

  const filterPanel = (
    <div className="space-y-6">
      <div>
        <label htmlFor="cari" className="label">
          Pencarian
        </label>
        <div className="relative">
          <Search
            aria-hidden="true"
            size={16}
            className="absolute top-1/2 left-3 -translate-y-1/2 text-cocoa-500"
          />
          <input
            id="cari"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Nama produk, kode, atau warna"
            className="field pl-9"
          />
        </div>
      </div>

      <div>
        <span className="label">Kategori</span>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="field"
          aria-label="Filter kategori"
        >
          <option value="all">Semua kategori</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <span className="label">Koleksi</span>
        <select
          value={collection}
          onChange={(e) => setCollection(e.target.value)}
          className="field"
          aria-label="Filter koleksi"
        >
          <option value="all">Semua koleksi</option>
          {collections.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <fieldset>
        <legend className="label">Warna</legend>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setColor("all")}
            aria-pressed={color === "all"}
            className={`rounded-full border px-3 py-1 text-xs transition-colors ${
              color === "all" ? "border-plum-600 bg-plum-50 text-plum-700" : "border-mauve"
            }`}
          >
            Semua
          </button>
          {colors.map((c) => (
            <button
              key={c.name}
              type="button"
              onClick={() => setColor(c.name)}
              aria-pressed={color === c.name}
              className={`flex items-center gap-2 rounded-full border px-3 py-1 text-xs transition-colors ${
                color === c.name ? "border-plum-600 bg-plum-50 text-plum-700" : "border-mauve"
              }`}
            >
              <span
                aria-hidden="true"
                className="h-3 w-3 rounded-full border border-plum-200"
                style={{ backgroundColor: c.hex }}
              />
              {c.name}
            </button>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="harga" className="label">
          Harga maksimum: Rp {maxPrice.toLocaleString("id-ID")}
        </label>
        <input
          id="harga"
          type="range"
          min={50000}
          max={300000}
          step={10000}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-plum"
        />
      </div>

      <label className="flex items-center gap-2 text-sm text-cocoa-600">
        <input
          type="checkbox"
          checked={stockOnly}
          onChange={(e) => setStockOnly(e.target.checked)}
          className="h-4 w-4 accent-plum"
        />
        Hanya tampilkan yang ada stok
      </label>

      {hasFilter ? (
        <button type="button" onClick={reset} className="btn btn-secondary w-full">
          <X aria-hidden="true" size={16} />
          Hapus Filter
        </button>
      ) : null}
    </div>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
      <div className="hidden lg:block">
        <div className="card p-5">{filterPanel}</div>
      </div>

      <div className="min-w-0">
        <div className="mb-4 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            className="btn btn-secondary lg:hidden"
          >
            <SlidersHorizontal aria-hidden="true" size={16} />
            Filter
          </button>
          <p className="text-sm text-cocoa-500">{visible.length} produk</p>
          <label className="flex items-center gap-2 text-sm">
            <span className="hidden sm:inline">Urutkan</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="field !min-h-0 py-2"
              aria-label="Urutkan produk"
            >
              {sortOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {visible.length === 0 ? (
          <div className="card px-6 py-12 text-center">
            <h3>Produk tidak ditemukan</h3>
            <p className="measure mx-auto mt-2 text-sm text-cocoa-600">
              Coba ubah kata kunci atau filter, lalu tekan Hapus Filter.
            </p>
            {hasFilter ? (
              <button type="button" onClick={reset} className="btn btn-primary mt-5">
                Hapus Filter
              </button>
            ) : null}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((product) => {
              const matchingVariant = product.variants.find((variant) => {
                if (color !== "all" && variant.colorName !== color) return false;
                if (stockOnly && stockAvailable(variant.stokSiap, variant.reserved) <= 0) return false;
                return effectivePrice(variant.price, variant.promoPrice) <= maxPrice;
              });
              return (
                <ProductCard
                  key={product.id}
                  product={product}
                  variantId={matchingVariant?.id}
                />
              );
            })}
          </div>
        )}
      </div>

      {filtersOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Tutup filter"
            onClick={() => setFiltersOpen(false)}
            className="absolute inset-0 bg-cocoa-800/40"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Filter produk"
            className="absolute top-0 left-0 h-full w-80 overflow-auto bg-cream p-5"
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="font-heading text-lg">Filter</span>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                aria-label="Tutup filter"
                className="rounded-[8px] p-1 transition-colors hover:bg-plum-50"
              >
                <X aria-hidden="true" size={20} />
              </button>
            </div>
            {filterPanel}
          </div>
        </div>
      ) : null}
    </div>
  );
}
