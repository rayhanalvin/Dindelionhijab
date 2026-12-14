"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/auth/auth-form";
import { showToast } from "@/components/ui/toast";
import { formatRupiah } from "@/lib/format";

/** Format angka menjadi teks ribuan Indonesia. */
function formatThousands(value: string): string {
  const digits = value.replace(/[^\d]/g, "");
  if (!digits) return "";
  return new Intl.NumberFormat("id-ID").format(Number(digits));
}

function parseThousands(value: string): number {
  const digits = value.replace(/[^\d]/g, "");
  return digits ? Number(digits) : 0;
}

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
    const amount = parseThousands(form.amount);
    if (!form.date || !form.category.trim() || amount <= 0) {
      showToast("Tanggal, kategori, dan jumlah wajib diisi dengan benar.", "error");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/admin/finance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: form.kind,
          date: form.date,
          category: form.category,
          amount,
          note: form.note.trim() || undefined,
        }),
      });
      const data = (await res.json().catch(() => ({ ok: false, message: "Respons server tidak terbaca." }))) as { ok: boolean; message?: string };
      if (!res.ok || !data.ok) {
        showToast(data.message ?? "Gagal menyimpan catatan kas.", "error");
        return;
      }
    setOpen(false);
    setForm({ kind: "pengeluaran", date: "", category: "", amount: "", note: "" });
    showToast("Catatan kas disimpan.");
    router.refresh();
    } catch {
      showToast("Koneksi ke server terputus. Catatan belum tersimpan.", "error");
    } finally {
      setBusy(false);
    }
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
        size="lg"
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
          <Field id="fc" label="Kategori" value={form.category} onChange={(v) => setForm({ ...form, category: v })} hint="Contoh: Bahan Baku, Packing, Listrik, Modal awal." required />
          <div>
            <label htmlFor="fa" className="label">
              Jumlah (Rupiah) <span className="text-[#a83b3b]">*</span>
            </label>
            <div className="flex items-center gap-2">
              <span className="text-sm text-cocoa-500">Rp</span>
              <input
                id="fa"
                inputMode="numeric"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: formatThousands(e.target.value) })}
                placeholder="0"
                className="field"
              />
            </div>
            <p className="mt-1 text-xs text-cocoa-500">
              Hanya angka. Tersimpan sebagai {formatRupiah(parseThousands(form.amount))}.
            </p>
          </div>
          <Field id="fn" label="Catatan (opsional)" value={form.note} onChange={(v) => setForm({ ...form, note: v })} />
          <p className="text-xs text-cocoa-500">
            Pemasukan dari pesanan lunas dicatat otomatis. Pengeluaran batch yang
            sama ditolak sebagai duplikat.
          </p>
        </div>
      </Dialog>
    </>
  );
}
