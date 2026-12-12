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
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    void reload();
  }, [reload]);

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
      body: JSON.stringify({ weightGram: weight }),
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
  }, [weight]);

  const current = options.find((o) => `${o.courier}|${o.service}` === selectedCourier);
  const shippingFee = current?.cost ?? 0;

  // Voucher divalidasi ulang dan dihitung di server saat pesanan dibuat (Bab 6 O).
  // Ringkasan di sini menampilkan subtotal dan ongkir; diskon final tampil di Payment.
  const total = Math.max(0, subtotal + shippingFee);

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
    if (!current) {
      setError("Pilih ekspedisi dulu.");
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
        courier: current.courier,
        courierService: current.service,
        shippingFee: current.cost,
        voucherCode,
        note,
      }),
    });
    const data = (await res.json()) as { ok: boolean; message?: string; orderNumber?: string; total?: number };
    setLoading(false);
    if (!data.ok || !data.orderNumber) {
      setError(data.message ?? "Pesanan gagal dibuat. Coba lagi.");
      return;
    }
    showToast(`Pesanan ${data.orderNumber} sudah dibuat. Selesaikan pembayaran sebelum 24 jam.`);
    router.push(`/payment/${encodeURIComponent(data.orderNumber)}`);
  }

  return (
    <CustomerPage title="Checkout" subtitle="Isi identitas penerima, pilih ekspedisi, lalu buat pesanan.">
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className="card p-6">
            <h2 className="text-xl">Identitas Penerima</h2>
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

          <section className="card p-6">
            <h2 className="text-xl">Ekspedisi</h2>
            <div className="mt-4 space-y-4">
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
            </div>
          </section>

          <section className="card p-6">
            <h2 className="text-xl">Voucher dan Catatan</h2>
            <div className="mt-4 space-y-4">
              <Field
                id="voucher"
                label="Kode voucher"
                value={voucherCode}
                onChange={(v) => setVoucherCode(v.toUpperCase())}
                hint="Voucher divalidasi ulang saat pesanan dibuat."
              />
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
