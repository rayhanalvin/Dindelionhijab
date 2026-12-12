"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { CustomerPage } from "@/components/layout/customer-guard";
import { MediaFrame } from "@/components/ui/photo-placeholder";
import { showToast } from "@/components/ui/toast";
import { useBag } from "@/lib/bag";
import { effectivePrice, formatRupiah, stockAvailable } from "@/lib/format";
import type { VoucherView } from "@/lib/types";

export default function BagPage() {
  const { bag, updateItem, removeItem, reload } = useBag();
  const [code, setCode] = useState("");
  const [appliedCode, setAppliedCode] = useState<string | null>(null);
  const [voucher, setVoucher] = useState<VoucherView | null>(null);
  const [voucherError, setVoucherError] = useState("");

  useEffect(() => {
    void reload();
  }, [reload]);

  const rows = bag.map((item) => {
    const available = stockAvailable(item.stokSiap, item.reserved);
    const capped = Math.min(item.qty, Math.max(0, available));
    return { ...item, available, capped };
  });

  const subtotal = rows
    .filter((r) => r.selected && r.capped > 0)
    .reduce((sum, r) => sum + effectivePrice(r.price, r.promoPrice) * r.capped, 0);

  const discount = voucher
    ? voucher.type === "NOMINAL"
      ? Math.min(voucher.value, subtotal)
      : Math.round((subtotal * voucher.value) / 100)
    : 0;
  const total = Math.max(0, subtotal - discount);

  async function applyVoucher() {
    setVoucherError("");
    const res = await fetch("/api/voucher/check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, subtotal }),
    });
    const data = (await res.json()) as { ok: boolean; message?: string; voucher?: VoucherView };
    if (!data.ok || !data.voucher) {
      setVoucherError(data.message ?? "Voucher tidak berlaku.");
      setVoucher(null);
      setAppliedCode(null);
      return;
    }
    setVoucher(data.voucher);
    setAppliedCode(data.voucher.code);
    showToast("Voucher diterapkan.");
  }

  return (
    <CustomerPage title="Shopping Bag" subtitle="Centang produk yang ingin dibayar. Subtotal dihitung otomatis.">
      {bag.length === 0 ? (
        <div className="card px-6 py-12 text-center">
          <h3>Tas belanjamu masih kosong</h3>
          <p className="measure mx-auto mt-2 text-sm text-cocoa-600">
            Tas belanjamu masih kosong. Yuk, jelajahi koleksi di Explore.
          </p>
          <Link href="/explore" className="btn btn-primary mt-5">
            Lihat Koleksi
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          <ul className="space-y-4">
            {rows.map((row) => {
              const outOfStock = row.available === 0;
              return (
                <li key={row.variantId} className="card flex gap-4 p-4">
                  <input
                    type="checkbox"
                    checked={row.selected && !outOfStock}
                    disabled={outOfStock}
                    onChange={() => void updateItem(row.variantId, { selected: !row.selected })}
                    aria-label={`Pilih ${row.productName} warna ${row.colorName}`}
                    className="mt-1 h-4 w-4 accent-plum"
                  />
                  <div className="w-20 shrink-0">
                    <MediaFrame url="" alt={`Foto produk ${row.productName} warna ${row.colorName}`} label="Foto produk" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link href={`/explore/produk/${row.productSlug}`} className="font-heading text-lg text-cocoa-800 transition-colors hover:text-plum-700">
                      {row.productName}
                    </Link>
                    <p className="text-sm text-cocoa-500">
                      Warna {row.colorName} - SKU {row.sku}
                    </p>
                    <p className="mt-1 text-sm font-medium text-cocoa-800">
                      {formatRupiah(effectivePrice(row.price, row.promoPrice))}
                    </p>
                    {outOfStock ? (
                      <p className="mt-1 text-xs font-medium text-[#a83b3b]">Stok habis, tidak ikut subtotal</p>
                    ) : row.capped < row.qty ? (
                      <p className="mt-1 text-xs text-[#8a621f]">
                        Stok berkurang, jumlah disesuaikan ke {row.capped} unit.
                      </p>
                    ) : null}
                    <div className="mt-3 flex items-center gap-3">
                      <div className="flex items-center rounded-[8px] border border-mauve">
                        <button
                          type="button"
                          onClick={() => {
                            const next = Math.max(1, row.qty - 1);
                            void updateItem(row.variantId, { qty: next });
                          }}
                          disabled={outOfStock}
                          aria-label="Kurangi jumlah"
                          className="p-2 text-cocoa-600 transition-colors hover:bg-plum-50 disabled:opacity-50"
                        >
                          <Minus aria-hidden="true" size={14} />
                        </button>
                        <span className="w-8 text-center text-sm">{row.capped}</span>
                        <button
                          type="button"
                          onClick={() => {
                            const next = row.qty + 1;
                            if (next > row.available) {
                              showToast(`Jumlah dibatasi ke stok tersedia: ${row.available} unit.`, "info");
                              return;
                            }
                            void updateItem(row.variantId, { qty: next });
                          }}
                          disabled={outOfStock}
                          aria-label="Tambah jumlah"
                          className="p-2 text-cocoa-600 transition-colors hover:bg-plum-50 disabled:opacity-50"
                        >
                          <Plus aria-hidden="true" size={14} />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          void removeItem(row.variantId);
                          showToast("Produk dihapus dari tas belanja.");
                        }}
                        className="flex items-center gap-1 text-xs text-cocoa-500 transition-colors hover:text-[#a83b3b]"
                      >
                        <Trash2 aria-hidden="true" size={14} />
                        Hapus
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <aside className="lg:sticky lg:top-24 lg:h-fit">
            <div className="card p-6">
              <h2 className="text-xl">Ringkasan</h2>
              <div className="mt-4">
                <label htmlFor="voucher" className="label">Voucher</label>
                <div className="flex gap-2">
                  <input
                    id="voucher"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="Kode voucher"
                    className="field"
                  />
                  <button type="button" onClick={applyVoucher} className="btn btn-secondary">
                    Pakai
                  </button>
                </div>
                {voucherError ? (
                  <p role="alert" className="mt-1 text-xs text-[#a83b3b]">{voucherError}</p>
                ) : appliedCode ? (
                  <p className="mt-1 text-xs text-plum-700">Voucher {appliedCode} diterapkan.</p>
                ) : null}
              </div>

              <dl className="mt-6 space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-cocoa-500">Subtotal</dt>
                  <dd>{formatRupiah(subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-cocoa-500">Diskon</dt>
                  <dd>-{formatRupiah(discount)}</dd>
                </div>
                <div className="flex justify-between border-t border-plum-100 pt-2 text-base font-medium">
                  <dt>Total</dt>
                  <dd>{formatRupiah(total)}</dd>
                </div>
              </dl>

              <Link
                href={`/checkout?voucher=${appliedCode ?? ""}`}
                className={`btn btn-primary mt-6 w-full ${subtotal === 0 ? "pointer-events-none opacity-50" : ""}`}
                aria-disabled={subtotal === 0}
              >
                Lanjut ke Checkout
              </Link>
              <p className="mt-3 text-xs text-cocoa-500">
                Harga yang tampil adalah harga saat ini. Voucher divalidasi ulang di Checkout.
              </p>
            </div>
          </aside>
        </div>
      )}
    </CustomerPage>
  );
}
