"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CustomerPage } from "@/components/layout/customer-guard";
import { Field, FormError } from "@/components/auth/auth-form";
import { Dropdown } from "@/components/ui/dropdown";
import { showToast } from "@/components/ui/toast";
import { useSession } from "@/lib/session";
import { useBag } from "@/lib/bag";
import { effectivePrice, formatRupiah } from "@/lib/format";

interface ShippingOption {
  courier: string;
  service: string;
  eta: string;
  cost: number;
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<CustomerPage title="Checkout"><p className="text-sm text-cocoa-600">Memuat...</p></CustomerPage>}>
      <CheckoutForm />
    </Suspense>
  );
}

function CheckoutForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { user } = useSession();
  const { bag, reload } = useBag();

  const [name, setName] = useState(user?.name ?? "");
  const [whatsapp, setWhatsapp] = useState("");
  const [address, setAddress] = useState("");
  const [province, setProvince] = useState("");
  const [city, setCity] = useState("");
  const [postal, setPostal] = useState("");
  const [note, setNote] = useState("");
  const [voucherCode, setVoucherCode] = useState(params.get("voucher") ?? "");
  const [options, setOptions] = useState<ShippingOption[]>([]);
  const [selectedCourier, setSelectedCourier] = useState("");
  const [fulfillment, setFulfillment] = useState<"DELIVERY" | "PICKUP">("DELIVERY");
  const [pickupInfo, setPickupInfo] = useState<{ isActive: boolean; storeAddress: string; hours: string; instructions: string } | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [voucherDiscount, setVoucherDiscount] = useState(0);
  const [voucherMessage, setVoucherMessage] = useState("");
  const [availableVouchers, setAvailableVouchers] = useState<Array<{ code: string; type: "PERSEN" | "NOMINAL"; value: number; minSpend: number }>>([]);
  const [addressMode, setAddressMode] = useState<"MAIN" | "NEW">("MAIN");
  const [paymentMethods, setPaymentMethods] = useState<Array<{ id: string; provider: string; type: string }>>([]);
  const [selectedPaymentMethodId, setSelectedPaymentMethodId] = useState("");

  useEffect(() => {
    void reload();
  }, [reload]);

  useEffect(() => {
    let active = true;
    void fetch("/api/account/addresses")
      .then((res) => res.json())
      .then((data: { ok: boolean; items?: Array<{ recipientName: string; whatsapp: string; province: string; city: string; district: string; postalCode: string; fullAddress: string; isDefault: boolean }> }) => {
        if (!active) return;
        const main = data.items?.find((item) => item.isDefault) ?? data.items?.[0];
        if (!main) {
          setAddressMode("NEW");
          return;
        }
        setName(main.recipientName);
        setWhatsapp(main.whatsapp);
        setProvince(main.province);
        setCity(main.city);
        setPostal(main.postalCode);
        setAddress(main.fullAddress);
      })
      .catch(() => setAddressMode("NEW"));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    void fetch("/api/vouchers/available")
      .then((res) => res.json())
      .then((data: { ok: boolean; vouchers?: typeof availableVouchers }) => {
        if (active && data.ok) setAvailableVouchers(data.vouchers ?? []);
      })
      .catch(() => setAvailableVouchers([]));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    void fetch("/api/payment/methods")
      .then((res) => res.json())
      .then((data: { ok: boolean; methods?: Array<{ id: string; provider: string; type: string }> }) => {
        if (!active) return;
        const methods = data.methods ?? [];
        setPaymentMethods(methods);
        setSelectedPaymentMethodId(methods[0]?.id ?? "");
      })
      .catch(() => setPaymentMethods([]));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    void fetch("/api/pickup")
      .then((res) => res.json())
      .then((data: { ok: boolean; pickup?: typeof pickupInfo }) => {
        if (active && data.pickup) setPickupInfo(data.pickup);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const selected = bag.filter((i) => i.selected);
  const subtotal = selected.reduce(
    (sum, i) => sum + effectivePrice(i.price, i.promoPrice) * i.qty,
    0,
  );

  const weight = selected.length * 500;
  useEffect(() => {
    let active = true;
    void fetch("/api/shipping", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ weightGram: weight, city, postalCode: postal, province }),
    })
      .then((res) => res.json())
      .then((data: { ok: boolean; options?: ShippingOption[] }) => {
        if (!active || !data.options) return;
        setOptions(data.options);
        setSelectedCourier(`${data.options[0]?.courier}|${data.options[0]?.service}`);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [weight, city, postal, province]);

  const current = options.find((o) => `${o.courier}|${o.service}` === selectedCourier);
  const shippingFee = fulfillment === "PICKUP" ? 0 : (current?.cost ?? 0);

  useEffect(() => {
    const code = voucherCode.trim();
    if (!code) return;
    const timer = window.setTimeout(() => {
      void fetch("/api/voucher/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotal }),
      })
        .then(async (res) => ({ res, data: await res.json() as { ok: boolean; message?: string; voucher?: { type: "PERSEN" | "NOMINAL"; value: number } } }))
        .then(({ res, data }) => {
          if (!res.ok || !data.voucher) {
            setVoucherDiscount(0);
            setVoucherMessage(data.message ?? "Voucher tidak berlaku.");
            return;
          }
          const discount = data.voucher.type === "NOMINAL"
            ? data.voucher.value
            : Math.round((subtotal * data.voucher.value) / 100);
          setVoucherDiscount(Math.min(discount, subtotal));
          setVoucherMessage("Voucher berlaku untuk pesanan ini.");
        })
        .catch(() => {
          setVoucherDiscount(0);
          setVoucherMessage("Voucher belum dapat divalidasi.");
        });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [voucherCode, subtotal]);

  const total = Math.max(0, subtotal - voucherDiscount + shippingFee);

  async function submit() {
    setError("");
    if (!name.trim() || !whatsapp.trim() || !address.trim() || !postal.trim() || !province.trim() || !city.trim()) {
      setError("Lengkapi identitas penerima dan alamat lengkap.");
      return;
    }
    if (selected.length === 0) {
      setError("Pilih minimal satu produk di Shopping Bag.");
      return;
    }
    if (fulfillment === "DELIVERY" && !current) {
      setError("Pilih ekspedisi dulu.");
      return;
    }
    if (fulfillment === "DELIVERY" && !selectedPaymentMethodId) {
      setError("Pilih metode pembayaran yang aktif.");
      return;
    }
    setLoading(true);
    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        recipientName: name,
        whatsapp,
        province,
        city,
        postalCode: postal,
        fullAddress: address,
        courier: fulfillment === "PICKUP" ? "AMBIL_DI_TOKO" : current!.courier,
        courierService: fulfillment === "PICKUP" ? "PICKUP" : current!.service,
        shippingFee: fulfillment === "PICKUP" ? 0 : current!.cost,
        voucherCode,
        note,
        fulfillment,
      }),
    });
    const data = (await res.json()) as { ok: boolean; message?: string; orderNumber?: string; total?: number };
    setLoading(false);
    if (!data.ok || !data.orderNumber) {
      setError(data.message ?? "Pesanan gagal dibuat. Coba lagi.");
      return;
    }
    if (fulfillment === "PICKUP") {
      showToast(`Pesanan ${data.orderNumber} dibuat. Ambil pesanan ke toko dan lakukan pembayaran saat pengambilan.`);
      router.push(`/track-order/${encodeURIComponent(data.orderNumber)}`);
      return;
    }
    showToast(`Pesanan ${data.orderNumber} sudah dibuat. Selesaikan pembayaran sebelum 24 jam.`);
    router.push(`/payment/${encodeURIComponent(data.orderNumber)}?paymentMethodId=${encodeURIComponent(selectedPaymentMethodId)}`);
  }

  return (
    <CustomerPage title="Checkout" subtitle="Isi identitas penerima, pilih ekspedisi, lalu buat pesanan.">
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className="card p-6">
            <h2 className="text-xl">Identitas Penerima</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <button type="button" onClick={() => { setAddressMode("MAIN"); void fetch("/api/account/addresses").then((res) => res.json()).then((data: { ok: boolean; items?: Array<{ recipientName: string; whatsapp: string; province: string; city: string; postalCode: string; fullAddress: string; isDefault: boolean }> }) => { const main = data.items?.find((item) => item.isDefault) ?? data.items?.[0]; if (main) { setName(main.recipientName); setWhatsapp(main.whatsapp); setProvince(main.province); setCity(main.city); setPostal(main.postalCode); setAddress(main.fullAddress); } }); }} aria-pressed={addressMode === "MAIN"} className={`rounded-[12px] border p-3 text-left text-sm ${addressMode === "MAIN" ? "border-plum-600 bg-plum-50" : "border-plum-100"}`}>Gunakan Alamat Utama</button>
              <button type="button" onClick={() => { setAddressMode("NEW"); setName(""); setWhatsapp(""); setProvince(""); setCity(""); setPostal(""); setAddress(""); }} aria-pressed={addressMode === "NEW"} className={`rounded-[12px] border p-3 text-left text-sm ${addressMode === "NEW" ? "border-plum-600 bg-plum-50" : "border-plum-100"}`}>Masukkan Alamat Baru</button>
            </div>
            <div className="mt-4 space-y-4">
              {error ? <FormError message={error} /> : null}
              <Field id="nama" label="Nama penerima" value={name} onChange={setName} required />
              <Field id="wa" label="WhatsApp" value={whatsapp} onChange={setWhatsapp} required placeholder="0800XXXXXXXX" />
              <Field id="alamat" label="Alamat lengkap" value={address} onChange={setAddress} required />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="prov" label="Provinsi" value={province} onChange={setProvince} required />
                <Field id="kota" label="Kota atau kabupaten" value={city} onChange={setCity} required />
              </div>
              <Field id="pos" label="Kode pos" value={postal} onChange={setPostal} required />
            </div>
          </section>

          {fulfillment === "PICKUP" ? (
            <section className="card p-6">
              <h2 className="text-xl">Pembayaran Saat Pengambilan</h2>
              <p className="mt-3 text-sm text-cocoa-600">
                Untuk Ambil di Toko, tidak ada pembayaran online atau transfer lanjutan. Lakukan pembayaran langsung saat pesanan diambil.
              </p>
            </section>
          ) : (
          <section className="card p-6">
            <h2 className="text-xl">Metode Pembayaran</h2>
            {paymentMethods.length === 0 ? (
              <p className="mt-3 text-sm text-cocoa-600">Metode pembayaran aktif belum tersedia.</p>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {paymentMethods.map((method) => (
                  <button key={method.id} type="button" onClick={() => setSelectedPaymentMethodId(method.id)} aria-pressed={selectedPaymentMethodId === method.id} className={`rounded-[12px] border p-3 text-left text-sm ${selectedPaymentMethodId === method.id ? "border-plum-600 bg-plum-50" : "border-plum-100"}`}>
                    {method.provider}
                  </button>
                ))}
              </div>
            )}
          </section>
          )}

          <section className="card p-6">
            <h2 className="text-xl">Metode Pengiriman</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setFulfillment("DELIVERY")}
                aria-pressed={fulfillment === "DELIVERY"}
                className={`rounded-[12px] border p-4 text-left text-sm transition-colors ${
                  fulfillment === "DELIVERY" ? "border-plum-600 bg-plum-50" : "border-plum-100 hover:bg-plum-50"
                }`}
              >
                <span className="block font-medium text-cocoa-800">Dikirim (Ekspedisi)</span>
                <span className="block text-xs text-cocoa-500">Ongkir dihitung otomatis.</span>
              </button>
              {pickupInfo?.isActive ? (
                <button
                  type="button"
                  onClick={() => setFulfillment("PICKUP")}
                  aria-pressed={fulfillment === "PICKUP"}
                  className={`rounded-[12px] border p-4 text-left text-sm transition-colors ${
                    fulfillment === "PICKUP" ? "border-plum-600 bg-plum-50" : "border-plum-100 hover:bg-plum-50"
                  }`}
                >
                  <span className="block font-medium text-cocoa-800">Ambil Sendiri di Toko</span>
                  <span className="block text-xs text-cocoa-500">Tanpa ongkir kirim.</span>
                </button>
              ) : null}
            </div>
            {fulfillment === "PICKUP" && pickupInfo ? (
              <div className="mt-4 rounded-[12px] border border-plum-100 bg-plum-50/50 p-4 text-sm text-cocoa-600">
                <p className="font-medium text-cocoa-800">Lokasi pengambilan</p>
                {pickupInfo.storeAddress ? <p className="mt-1">{pickupInfo.storeAddress}</p> : null}
                {pickupInfo.hours ? <p className="mt-1">Jam pengambilan: {pickupInfo.hours}</p> : null}
                {pickupInfo.instructions ? <p className="mt-1">{pickupInfo.instructions}</p> : null}
              </div>
            ) : null}
          </section>

          <section className="card p-6">
            <h2 className="text-xl">Pilihan Ekspedisi</h2>
            <div className="mt-4 space-y-4">
              {fulfillment === "PICKUP" ? (
                <p className="text-sm text-cocoa-600">
                  Pesanan akan diambil di toko. Ongkir tidak dikenakan.
                </p>
              ) : (
                <>
              <Dropdown
                label="Ekspedisi dan layanan"
                value={selectedCourier}
                onChange={setSelectedCourier}
                options={options.map((o) => ({
                  value: `${o.courier}|${o.service}`,
                  label: `${o.courier} ${o.service} - ${formatRupiah(o.cost)} (${o.eta})`,
                }))}
              />
              <p className="text-xs text-cocoa-500">
                Ongkir dihitung dari kota dan kode pos tujuan. Perhitungan memakai
                berat total dan pilihan ekspedisi yang diaktifkan admin.
              </p>
                </>
              )}
            </div>
          </section>

          <section className="card p-6">
            <h2 className="text-xl">Voucher dan Catatan</h2>
            <div className="mt-4 space-y-4">
              {availableVouchers.length > 0 ? (
                <Dropdown
                  label="Pilih voucher tersedia"
                  value={voucherCode}
                  onChange={(code) => {
                    setVoucherCode(code.toUpperCase());
                    if (!code) {
                      setVoucherDiscount(0);
                      setVoucherMessage("");
                    }
                  }}
                  options={[{ value: "", label: "Tidak memakai voucher" }, ...availableVouchers.map((voucher) => ({ value: voucher.code, label: `${voucher.code} - ${voucher.type === "NOMINAL" ? formatRupiah(voucher.value) : `${voucher.value}%`}` }))]}
                />
              ) : null}
              <Field
                id="voucher"
                label="Kode voucher"
                value={voucherCode}
                onChange={(value) => {
                  const code = value.toUpperCase();
                  setVoucherCode(code);
                  if (!code.trim()) {
                    setVoucherDiscount(0);
                    setVoucherMessage("");
                  }
                }}
                hint="Voucher divalidasi ulang saat pesanan dibuat."
              />
              {voucherMessage ? (
                <p className={voucherDiscount > 0 ? "text-sm text-plum-700" : "text-sm text-[#a83b3b]"}>
                  {voucherMessage}
                </p>
              ) : null}
              <div>
                <label htmlFor="catatan" className="label">Catatan untuk penjual</label>
                <textarea id="catatan" value={note} onChange={(e) => setNote(e.target.value)} rows={3} className="field" placeholder="Opsional" />
              </div>
            </div>
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <div className="card p-6">
            <h2 className="text-xl">Ringkasan Pesanan</h2>
            <ul className="mt-4 space-y-3">
              {selected.length === 0 ? (
                <li className="text-sm text-cocoa-500">Belum ada produk dicentang di Shopping Bag.</li>
              ) : (
                selected.map((item) => (
                  <li key={item.variantId} className="flex justify-between gap-3 text-sm">
                    <span className="text-cocoa-600">
                      {item.productName}
                      <span className="block text-xs text-cocoa-500">{item.colorName} x {item.qty}</span>
                    </span>
                    <span>{formatRupiah(effectivePrice(item.price, item.promoPrice) * item.qty)}</span>
                  </li>
                ))
              )}
            </ul>
            <dl className="mt-6 space-y-2 border-t border-plum-100 pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-cocoa-500">Subtotal</dt>
                <dd>{formatRupiah(subtotal)}</dd>
              </div>
              {voucherDiscount > 0 ? (
                <div className="flex justify-between text-plum-700">
                  <dt>Diskon voucher</dt>
                  <dd>-{formatRupiah(voucherDiscount)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between">
                <dt className="text-cocoa-500">Ongkir</dt>
                <dd>{formatRupiah(shippingFee)}</dd>
              </div>
              <div className="flex justify-between border-t border-plum-100 pt-2 text-base font-medium">
                <dt>Total</dt>
                <dd>{formatRupiah(total)}</dd>
              </div>
            </dl>
            <button
              type="button"
              onClick={submit}
              disabled={loading || selected.length === 0}
              className="btn btn-primary mt-6 w-full"
            >
              {loading ? "Membuat pesanan..." : "Buat Pesanan"}
            </button>
            <p className="mt-3 text-xs text-cocoa-500">
              Setelah dibuat, pesanan menunggu pembayaran sebelum 24 jam. Stok
              direservasi saat pesanan dibuat.
            </p>
          </div>
        </aside>
      </div>
    </CustomerPage>
  );
}
