"use client";

import { useEffect, useState } from "react";
import { MapPin, Plus, Trash2 } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/auth/auth-form";
import { StatusBadge } from "@/components/ui/badges";
import { showToast } from "@/components/ui/toast";
import type { AddressView } from "@/lib/types";

export default function AlamatPage() {
  const [list, setList] = useState<AddressView[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    label: "",
    recipientName: "",
    whatsapp: "",
    province: "",
    city: "",
    district: "",
    postalCode: "",
    fullAddress: "",
  });

  async function load() {
    const res = await fetch("/api/account/addresses");
    const data = (await res.json()) as { ok: boolean; items?: AddressView[] };
    setList(data.items ?? []);
  }

  useEffect(() => {
    let active = true;
    fetch("/api/account/addresses")
      .then((res) => res.json())
      .then((data: { ok: boolean; items?: AddressView[] }) => {
        if (active) setList(data.items ?? []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function setDefault(id: string) {
    await fetch("/api/account/addresses", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    await load();
    showToast("Alamat utama diperbarui.");
  }

  async function remove(id: string) {
    await fetch("/api/account/addresses", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    await load();
    showToast("Alamat dihapus.");
  }

  async function save() {
    if (!form.label || !form.recipientName || !form.fullAddress) {
      showToast("Lengkapi label, nama penerima, dan alamat lengkap.", "error");
      return;
    }
    const res = await fetch("/api/account/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = (await res.json()) as { ok: boolean; message?: string };
    if (!data.ok) {
      showToast(data.message ?? "Gagal menyimpan alamat.", "error");
      return;
    }
    setOpen(false);
    await load();
    showToast("Alamat ditambahkan.");
    setForm({ label: "", recipientName: "", whatsapp: "", province: "", city: "", district: "", postalCode: "", fullAddress: "" });
  }

  return (
    <div className="space-y-4">
      <div className="card flex items-center justify-between p-6">
        <div>
          <h2 className="text-xl">My Addresses</h2>
          <p className="mt-1 text-sm text-cocoa-600">Simpan beberapa alamat dan pilih satu sebagai alamat utama.</p>
        </div>
        <button type="button" onClick={() => setOpen(true)} className="btn btn-primary">
          <Plus aria-hidden="true" size={16} />
          Tambah
        </button>
      </div>

      {list.length === 0 ? (
        <div className="card px-6 py-12 text-center text-sm text-cocoa-600">
          Belum ada alamat tersimpan.
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {list.map((addr) => (
            <li key={addr.id} className="card p-5">
              <div className="flex items-start justify-between gap-3">
                <span className="flex items-center gap-2 font-medium text-cocoa-800">
                  <MapPin aria-hidden="true" size={16} className="text-plum-600" />
                  {addr.label}
                </span>
                {addr.isDefault ? <StatusBadge label="Utama" tone="brand" /> : null}
              </div>
              <p className="mt-2 text-sm text-cocoa-600">
                {addr.recipientName}
                <br />
                {addr.fullAddress}
                <br />
                {addr.district}, {addr.city}, {addr.province} {addr.postalCode}
                <br />
                WhatsApp {addr.whatsapp}
              </p>
              <div className="mt-4 flex gap-2">
                {!addr.isDefault ? (
                  <button type="button" onClick={() => setDefault(addr.id)} className="btn btn-secondary">
                    Jadikan Utama
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => remove(addr.id)}
                  className="flex items-center gap-1 px-2 text-xs text-cocoa-500 transition-colors hover:text-[#a83b3b]"
                >
                  <Trash2 aria-hidden="true" size={14} />
                  Hapus
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Tambah Alamat"
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} className="btn btn-ghost">Batal</button>
            <button type="button" onClick={save} className="btn btn-primary">Simpan</button>
          </>
        }
      >
        <div className="space-y-4">
          <Field id="label" label="Label" value={form.label} onChange={(v) => setForm({ ...form, label: v })} required />
          <Field id="rec" label="Nama penerima" value={form.recipientName} onChange={(v) => setForm({ ...form, recipientName: v })} required />
          <Field id="wa2" label="WhatsApp" value={form.whatsapp} onChange={(v) => setForm({ ...form, whatsapp: v })} />
          <Field id="prov" label="Provinsi" value={form.province} onChange={(v) => setForm({ ...form, province: v })} />
          <Field id="kota2" label="Kota atau kabupaten" value={form.city} onChange={(v) => setForm({ ...form, city: v })} />
          <Field id="kec" label="Kecamatan" value={form.district} onChange={(v) => setForm({ ...form, district: v })} />
          <Field id="pos2" label="Kode pos" value={form.postalCode} onChange={(v) => setForm({ ...form, postalCode: v })} />
          <Field id="alamat2" label="Alamat lengkap" value={form.fullAddress} onChange={(v) => setForm({ ...form, fullAddress: v })} required />
        </div>
      </Dialog>
    </div>
  );
}
