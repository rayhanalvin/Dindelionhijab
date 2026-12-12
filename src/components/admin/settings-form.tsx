"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import { Card } from "@/components/admin/admin-ui";
import { Field } from "@/components/auth/auth-form";
import { showToast } from "@/components/ui/toast";

export interface PickupSetting {
  isActive: boolean;
  storeAddress: string;
  hours: string;
  instructions: string;
}

export function SettingsForm({
  store,
  shipping,
  pickup,
}: {
  store: { name: string; address: string; whatsapp: string; email: string; instagram: string; tiktok: string };
  shipping: Record<string, boolean>;
  pickup: PickupSetting;
}) {
  const [s, setS] = useState(store);
  const [ship, setShip] = useState(shipping);
  const [pick, setPick] = useState(pickup);
  const [notifEmail, setNotifEmail] = useState(store.email);
  const [loading, setLoading] = useState(false);

  async function save() {
    setLoading(true);
    const res = await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ store: s, shipping: ship, pickup: pick, notifEmail }),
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
        <p className="text-sm text-cocoa-500">
          Metode pembayaran dan rekening tujuan diatur di kartu Pengaturan
          Pembayaran, sehingga perubahan langsung tersinkronisasi ke Checkout dan
          halaman Pembayaran pelanggan.
        </p>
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

      <Card title="Ambil Sendiri di Toko">
        <p className="mb-3 text-xs text-cocoa-500">
          Bila aktif, pelanggan dapat memilih Ambil Sendiri di Toko saat checkout
          tanpa ongkir. Pelanggan datang ke alamat toko sesuai jam pengambilan.
        </p>
        <div className="space-y-4">
          <label className="flex items-center justify-between">
            <span className="text-sm text-cocoa-600">Aktifkan Ambil Sendiri di Toko</span>
            <input
              type="checkbox"
              checked={pick.isActive}
              onChange={(e) => setPick({ ...pick, isActive: e.target.checked })}
              className="h-4 w-4 accent-plum"
              aria-label="Aktifkan Ambil Sendiri di Toko"
            />
          </label>
          <Field id="pk-addr" label="Alamat toko untuk pengambilan" value={pick.storeAddress} onChange={(v) => setPick({ ...pick, storeAddress: v })} />
          <Field id="pk-hours" label="Jam pengambilan" value={pick.hours} onChange={(v) => setPick({ ...pick, hours: v })} hint="Mis. Senin-Sabtu 09.00-17.00 WIB." />
          <div>
            <label htmlFor="pk-inst" className="label">Petunjuk pengambilan</label>
            <textarea
              id="pk-inst"
              value={pick.instructions}
              onChange={(e) => setPick({ ...pick, instructions: e.target.value })}
              rows={3}
              className="field"
              placeholder="Mis. Tunjukkan nomor pesanan kepada petugas."
            />
          </div>
        </div>
      </Card>
    </>
  );
}
