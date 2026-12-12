"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, Trash2 } from "lucide-react";
import { MediaFrame } from "@/components/ui/photo-placeholder";
import { showToast } from "@/components/ui/toast";
import { formatRupiah } from "@/lib/format";

interface WishRow {
  id: string;
  name: string;
  slug: string;
  basePrice: number;
  promoPrice: number | null;
}

export default function WishlistPage() {
  const [items, setItems] = useState<WishRow[]>([]);
  const [loaded, setLoaded] = useState(false);

  async function load() {
    const res = await fetch("/api/wishlist");
    const data = (await res.json()) as { ok: boolean; items?: WishRow[] };
    setItems(data.items ?? []);
    setLoaded(true);
  }

  useEffect(() => {
    let active = true;
    fetch("/api/wishlist")
      .then((res) => res.json())
      .then((data: { ok: boolean; items?: WishRow[] }) => {
        if (!active) return;
        setItems(data.items ?? []);
        setLoaded(true);
      })
      .catch(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  async function remove(productId: string) {
    await fetch("/api/wishlist", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId }),
    });
    await load();
    showToast("Produk dihapus dari Wishlist.");
  }

  return (
    <div className="space-y-4">
      <div className="card p-6">
        <h2 className="text-xl">Wishlist</h2>
        <p className="mt-1 text-sm text-cocoa-600">Produk favoritmu. Kamu bisa menghapusnya kapan saja.</p>
      </div>
      {loaded && items.length === 0 ? (
        <div className="card px-6 py-12 text-center">
          <Heart aria-hidden="true" size={24} className="mx-auto text-mauve" />
          <h3 className="mt-2">Wishlist masih kosong</h3>
          <p className="measure mx-auto mt-2 text-sm text-cocoa-600">
            Simpan produk favoritmu dari halaman detail produk.
          </p>
          <Link href="/explore" className="btn btn-primary mt-4">
            Lihat Koleksi
          </Link>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {items.map((product) => (
            <li key={product.id} className="card flex gap-4 p-4">
              <div className="w-20 shrink-0">
                <MediaFrame url="" alt={`Foto produk ${product.name}`} label="Foto produk" />
              </div>
              <div className="min-w-0 flex-1">
                <Link href={`/explore/produk/${product.slug}`} className="font-heading text-lg transition-colors hover:text-plum-700">
                  {product.name}
                </Link>
                <p className="text-sm text-cocoa-500">
                  {formatRupiah(product.promoPrice ?? product.basePrice)}
                </p>
                <button
                  type="button"
                  onClick={() => remove(product.id)}
                  className="mt-3 flex items-center gap-1 text-xs text-cocoa-500 transition-colors hover:text-[#a83b3b]"
                >
                  <Trash2 aria-hidden="true" size={14} />
                  Hapus
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
