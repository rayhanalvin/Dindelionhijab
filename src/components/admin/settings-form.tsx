"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import { Card } from "@/components/admin/admin-ui";
import { Field } from "@/components/auth/auth-form";
import { showToast } from "@/components/ui/toast";

export function SettingsForm({
  store,
  payment,
  shipping,
}: {
  store: { name: string; address: string; whatsapp: string; email: string; instagram: string; tiktok: string };
  payment: Record<string, boolean>;
  shipping: Record<string, boolean>;
}) {
  const [s, setS] = useState(store);
  const [pay, setPay] = useState(payment);
  const [ship, setShip] = useState(shipping);
  const [notifEmail, setNotifEmail] = useState(store.email);
  const [loading, setLoading] = useState(false);

  async function save() {
    setLoading(true);
    const res = await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ store: s, payment: pay, shipping: ship, notifEmail }),
    });
    const data = (await res.json()) as { ok: boolean; message?: string };
    setLoading(false);
    showToast(data.ok ? "Pengaturan disimpan." : (data.message ?? "Gagal menyimpan."), data.ok ? "success" : "error");
  }

  return (
    <>
      <Card
        title="Profil Toko"
        action={
          <button type="button" onClick={save} disabled={loading} className="btn btn-primary">
            <Save aria-hidden="true" size={16} />
            {loading ? "Menyimpan..." : "Simpan"}
          </button>
        }
      >
        <div className="space-y-4">
          <Field id="snama" label="Nama toko" value={s.name} onChange={(v) => setS({ ...s, name: v })} />
          <Field id="salamat" label="Alamat" value={s.address} onChange={(v) => setS({ ...s, address: v })} />
          <Field id="swa" label="Nomor WhatsApp" value={s.whatsapp} onChange={(v) => setS({ ...s, whatsapp: v })} />
          <Field id="semail" label="Email resmi" value={s.email} onChange={(v) => setS({ ...s, email: v })} />
          <Field id="sinsta" label="Instagram" value={s.instagram} onChange={(v) => setS({ ...s, instagram: v })} />
          <Field id="stiktok" label="TikTok" value={s.tiktok} onChange={(v) => setS({ ...s, tiktok: v })} />
          <Field id="nemail" label="Email notifikasi" value={notifEmail} onChange={setNotifEmail} hint="Untuk pesanan baru dan webhook gagal." />
        </div>
      </Card>

      <Card title="Payment">
        <p className="mb-3 text-xs text-cocoa-500">
          Kanal yang aktif. Kunci rahasia tidak ditampilkan kembali setelah
          disimpan dan hanya ada di variabel lingkungan server.
        </p>
        <ul className="space-y-3">
          {[
            { key: "qris", label: "QRIS" },
            { key: "va", label: "Virtual Account" },
            { key: "transfer", label: "Transfer Bank" },
            { key: "ewallet", label: "E-Wallet" },
          ].map((c) => (
            <li key={c.key} className="flex items-center justify-between">
              <span className="text-sm text-cocoa-600">{c.label}</span>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={Boolean(pay[c.key])}
                  onChange={(e) => setPay({ ...pay, [c.key]: e.target.checked })}
                  className="h-4 w-4 accent-plum"
                  aria-label={`Aktifkan ${c.label}`}
                />
                {pay[c.key] ? "Aktif" : "Nonaktif"}
              </label>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Shipping">
        <p className="mb-3 text-xs text-cocoa-500">
          Ekspedisi yang diizinkan. Ongkir dihitung di server berdasarkan berat.
        </p>
        <ul className="space-y-3">
          {[
            { key: "jne", label: "JNE" },
            { key: "sic", label: "SiCepat" },
            { key: "jnt", label: "J&T Express" },
          ].map((c) => (
            <li key={c.key} className="flex items-center justify-between">
              <span className="text-sm text-cocoa-600">{c.label}</span>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={Boolean(ship[c.key])}
                  onChange={(e) => setShip({ ...ship, [c.key]: e.target.checked })}
                  className="h-4 w-4 accent-plum"
                  aria-label={`Aktifkan ${c.label}`}
                />
                {ship[c.key] ? "Aktif" : "Nonaktif"}
              </label>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
