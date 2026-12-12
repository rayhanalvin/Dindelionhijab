"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Minus, Plus, Trash2, Package, Wallet, History } from "lucide-react";
import { CustomerPage } from "@/components/layout/customer-guard";
import { MediaFrame } from "@/components/ui/photo-placeholder";
import { StatusBadge } from "@/components/ui/badges";
import { showToast } from "@/components/ui/toast";
import { useBag } from "@/lib/bag";
import { effectivePrice, formatDateShort, formatRupiah, stockAvailable } from "@/lib/format";
import { PAYMENT_STATUS_LABEL, orderStatusLabel } from "@/lib/types";
import type { PaymentStatus, OrderStatus, OrderItemView } from "@/lib/types";

interface BagOrder {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  fulfillment: "DELIVERY" | "PICKUP";
  total: number;
  createdAt: string;
  paymentDueAt: string | null;
  paymentStatus: PaymentStatus | null;
  methodLabel: string | null;
  items: OrderItemView[];
}

const TABS = [
  { id: "cart", label: "Keranjang", icon: Package },
  { id: "unpaid", label: "Belum Dibayar", icon: Wallet },
  { id: "history", label: "Riwayat Transaksi", icon: History },
] as const;

type TabId = (typeof TABS)[number]["id"];

function toneOf(status: string): "success" | "error" | "warning" | "brand" | "neutral" {
  if (status === "SETTLEMENT") return "success";
  if (status === "FAILED" || status === "EXPIRED" || status === "CANCELLED" || status === "REFUNDED") return "error";
  if (status === "AWAITING_VERIFICATION") return "brand";
  return "warning";
}

/**
 * Shopping Bag dengan tiga tab (Bab 6 bagian N): Keranjang (belum checkout),
 * Belum Dibayar (sudah checkout, belum lunas), dan Riwayat Transaksi.
 * Pelanggan tetap dapat melanjutkan pembayaran setelah logout/login kembali
 * karena data berasal dari server.
 */
export default function BagPage() {
  const { bag, updateItem, removeItem, reload } = useBag();
  const [tab, setTab] = useState<TabId>("cart");
  const [code, setCode] = useState("");
  const [appliedCode, setAppliedCode] = useState<string | null>(null);
  const [discount, setDiscount] = useState(0);
  const [voucherError, setVoucherError] = useState("");
  const [orders, setOrders] = useState<BagOrder[]>([]);

  useEffect(() => {
    void reload();
  }, [reload]);

  useEffect(() => {
    let active = true;
    void fetch("/api/orders")
      .then((res) => res.json())
      .then((data: { ok: boolean; orders?: BagOrder[] }) => {
        if (active && data.orders) setOrders(data.orders);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const rows = bag.map((item) => {
    const available = stockAvailable(item.stokSiap, item.reserved);
    const capped = Math.min(item.qty, Math.max(0, available));
    return { ...item, available, capped };
  });

  const subtotal = rows
    .filter((r) => r.selected && r.capped > 0)
    .reduce((sum, r) => sum + effectivePrice(r.price, r.promoPrice) * r.capped, 0);
  const total = Math.max(0, subtotal - discount);

  async function applyVoucher() {
    setVoucherError("");
    const res = await fetch("/api/voucher/check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, subtotal }),
    });
    const data = (await res.json()) as {
      ok: boolean;
      message?: string;
      voucher?: { type: string; value: number; code: string };
    };
    if (!data.ok || !data.voucher) {
      setVoucherError(data.message ?? "Voucher tidak berlaku.");
      setAppliedCode(null);
      setDiscount(0);
      return;
    }
    setAppliedCode(data.voucher.code);
    setDiscount(
      data.voucher.type === "NOMINAL"
        ? Math.min(data.voucher.value, subtotal)
        : Math.round((subtotal * data.voucher.value) / 100),
    );
    showToast("Voucher diterapkan.");
  }

  const unpaid = orders.filter(
    (o) =>
      o.status === "PENDING_PAYMENT" &&
      (!o.paymentStatus || ["PENDING", "AWAITING_VERIFICATION"].includes(o.paymentStatus)),
  );

  return (
    <CustomerPage title="Shopping Bag" subtitle="Keranjang, pesanan belum dibayar, dan riwayat transaksimu.">
      {/* Tab */}
      <div role="tablist" aria-label="Bagian tas belanja" className="mb-6 flex gap-2 overflow-x-auto">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 rounded-[8px] border px-4 py-2 text-sm whitespace-nowrap transition-colors ${
                active
                  ? "border-plum-600 bg-plum-200/50 font-medium text-plum-800"
                  : "border-plum-100 text-cocoa-600 hover:bg-plum-50"
              }`}
            >
              <Icon aria-hidden="true" size={16} />
              {t.label}
              {t.id === "cart" && bag.length > 0 ? (
                <span className="rounded-full bg-plum-600 px-1.5 text-[10px] text-cream">{bag.length}</span>
              ) : null}
            </button>
          );
        })}
      </div>

      {tab === "cart" ? (
        bag.length === 0 ? (
          <div className="card px-6 py-12 text-center">
            <h3>Tas belanjamu masih kosong</h3>
            <p className="measure mx-auto mt-2 text-sm text-cocoa-600">
              Yuk, jelajahi koleksi di Produk Kami.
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
        )
      ) : null}

      {tab === "unpaid" ? (
        <section className="space-y-4">
          {unpaid.length === 0 ? (
            <div className="card px-6 py-12 text-center">
              <Wallet aria-hidden="true" size={28} className="mx-auto text-plum-400" />
              <p className="mt-3 text-sm text-cocoa-600">Tidak ada pesanan yang menunggu pembayaran.</p>
            </div>
          ) : (
            <ul className="space-y-4">
              {unpaid.map((order) => {
                const status = order.paymentStatus ?? "PENDING";
                return (
                  <li key={order.id} className="card p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-mono text-sm text-cocoa-800">{order.orderNumber}</p>
                        <p className="text-xs text-cocoa-500">Dibuat {formatDateShort(order.createdAt)}</p>
                      </div>
                      <StatusBadge label={PAYMENT_STATUS_LABEL[status]} tone={toneOf(status)} />
                    </div>
                    <ul className="mt-3 space-y-1 text-sm text-cocoa-600">
                      {order.items.map((item) => (
                        <li key={item.id}>{item.productName} ({item.colorName}) x {item.qty}</li>
                      ))}
                    </ul>
                    <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                      <div className="flex gap-2">
                        <span className="text-cocoa-500">Total tagihan</span>
                        <span className="font-medium">{formatRupiah(order.total)}</span>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-cocoa-500">Metode</span>
                        <span>{order.methodLabel ?? "Belum dipilih"}</span>
                      </div>
                      {order.paymentDueAt ? (
                        <div className="flex gap-2">
                          <span className="text-cocoa-500">Batas bayar</span>
                          <span>{new Date(order.paymentDueAt).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })}</span>
                        </div>
                      ) : null}
                    </dl>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Link href={`/payment/${encodeURIComponent(order.orderNumber)}`} className="btn btn-primary">
                        Lanjutkan Pembayaran
                      </Link>
                      <Link href={`/track-order/${encodeURIComponent(order.orderNumber)}`} className="btn btn-secondary">
                        Lacak Pesanan
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      ) : null}

      {tab === "history" ? (
        <section className="space-y-3">
          {orders.length === 0 ? (
            <div className="card px-6 py-12 text-center text-sm text-cocoa-600">
              Belum ada riwayat transaksi.
            </div>
          ) : (
            <ul className="space-y-3">
              {orders.map((order) => (
                <li key={order.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
                  <div>
                    <p className="font-mono text-sm text-cocoa-800">{order.orderNumber}</p>
                    <p className="text-xs text-cocoa-500">
                      {formatDateShort(order.createdAt)} - {formatRupiah(order.total)}
                      {order.fulfillment === "PICKUP" ? " - Ambil di Toko" : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge
                      label={orderStatusLabel(order.status, order.fulfillment)}
                      tone={
                        order.status === "COMPLETED"
                          ? "success"
                          : order.status === "CANCELLED" || order.status === "REFUNDED"
                            ? "error"
                            : "brand"
                      }
                    />
                    {order.paymentStatus ? (
                      <StatusBadge label={PAYMENT_STATUS_LABEL[order.paymentStatus]} tone={toneOf(order.paymentStatus)} />
                    ) : null}
                    <Link href={`/track-order/${encodeURIComponent(order.orderNumber)}`} className="btn btn-secondary">
                      Detail
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}
    </CustomerPage>
  );
}
