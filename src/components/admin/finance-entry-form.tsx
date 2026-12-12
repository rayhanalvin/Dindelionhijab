"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/auth/auth-form";
import { showToast } from "@/components/ui/toast";

export function FinanceEntryForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    kind: "pengeluaran" as "pengeluaran" | "modal",
    date: "",
    category: "",
    amount: "",
    note: "",
  });

  async function save() {
    if (!form.date || !form.category.trim() || !form.amount) {
      showToast("Tanggal, kategori, dan jumlah wajib diisi.", "error");
      return;
    }
    setBusy(true);
    const res = await fetch("/api/admin/finance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: form.kind,
        date: form.date,
        category: form.category,
        amount: Number(form.amount),
        note: form.note || undefined,
      }),
    });
    const data = (await res.json()) as { ok: boolean; message?: string };
    setBusy(false);
    if (!data.ok) {
      showToast(data.message ?? "Gagal menyimpan catatan kas.", "error");
      return;
    }
    setOpen(false);
    setForm({ kind: "pengeluaran", date: "", category: "", amount: "", note: "" });
    showToast("Catatan kas disimpan.");
    router.refresh();
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn btn-primary">
        <Plus aria-hidden="true" size={16} />
        Catat Kas
      </button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Catat Kas"
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} className="btn btn-ghost">Batal</button>
            <button type="button" onClick={save} disabled={busy} className="btn btn-primary">{busy ? "Menyimpan..." : "Simpan"}</button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label htmlFor="fk" className="label">Jenis</label>
            <select id="fk" value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value as "pengeluaran" | "modal" })} className="field">
              <option value="pengeluaran">Pengeluaran</option>
              <option value="modal">Modal</option>
            </select>
          </div>
          <Field id="fd" label="Tanggal" type="date" value={form.date} onChange={(v) => setForm({ ...form, date: v })} required />
          <Field id="fc" label="Kategori" value={form.category} onChange={(v) => setForm({ ...form, category: v })} hint="Contoh Bahan Baku, Packing, Listrik." required />
          <Field id="fa" label="Jumlah" value={form.amount} onChange={(v) => setForm({ ...form, amount: v })} hint="Angka rupiah tanpa titik." required />
          <Field id="fn" label="Catatan" value={form.note} onChange={(v) => setForm({ ...form, note: v })} />
          <p className="text-xs text-cocoa-500">
            Catatan pengeluaran untuk batch yang sama ditolak sebagai duplikat.
            Pemasukan dari pesanan Paid dicatat otomatis.
          </p>
        </div>
      </Dialog>
    </>
  );
}
