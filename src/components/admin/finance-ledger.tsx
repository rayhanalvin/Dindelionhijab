"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Card } from "@/components/admin/admin-ui";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/auth/auth-form";
import { showToast } from "@/components/ui/toast";
import { DemoBadge } from "@/components/ui/badges";
import { formatRupiah } from "@/lib/format";

export interface LedgerRow {
  id: string;
  date: string;
  category: string;
  amount: number;
  note?: string;
  kind: "modal" | "pemasukan" | "pengeluaran";
  isDemo?: boolean;
}

type LedgerKind = "modal" | "pengeluaran";

const KIND_LABEL: Record<LedgerKind, string> = {
  modal: "Modal",
  pengeluaran: "Pengeluaran",
};

/** Format angka menjadi teks ribuan Indonesia, mis. 1000000 -> "1.000.000". */
function formatThousands(value: string): string {
  const digits = value.replace(/[^\d]/g, "");
  if (!digits) return "";
  return new Intl.NumberFormat("id-ID").format(Number(digits));
}

function parseThousands(value: string): number {
  const digits = value.replace(/[^\d]/g, "");
  return digits ? Number(digits) : 0;
}

/**
 * Buku besar keuangan: tabel dengan tombol Tambah, Edit, dan Hapus yang
 * benar-benar menyimpan ke database. Kolom jumlah memakai format rupiah dan
 * hanya menerima angka (Bab 6 bagian AC, Bab 7).
 */
export function FinanceLedger({
  title,
  rows,
  kinds,
  emptyLabel,
}: {
  title: string;
  rows: LedgerRow[];
  kinds: LedgerKind[];
  emptyLabel: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    kind: (kinds[0] ?? "pengeluaran") as LedgerKind,
    date: "",
    category: "",
    amount: "",
    note: "",
  });

  function openCreate() {
    setEditId(null);
    setForm({
      kind: kinds[0] ?? "pengeluaran",
      date: new Date().toISOString().slice(0, 10),
      category: "",
      amount: "",
      note: "",
    });
    setOpen(true);
  }

  function openEdit(row: LedgerRow) {
    setEditId(row.id);
    setForm({
      kind: row.kind === "modal" ? "modal" : "pengeluaran",
      date: row.date.slice(0, 10),
      category: row.category,
      amount: formatThousands(String(row.amount)),
      note: row.note ?? "",
    });
    setOpen(true);
  }

  async function save() {
    const amount = parseThousands(form.amount);
    if (!form.date || !form.category.trim() || amount <= 0) {
      showToast("Tanggal, kategori, dan jumlah wajib diisi dengan benar.", "error");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/admin/finance", {
        method: editId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editId ?? undefined,
          kind: form.kind,
          date: form.date,
          category: form.category,
          amount,
          note: form.note.trim() || undefined,
        }),
      });
      const data = (await res.json().catch(() => ({ ok: false, message: "Respons server tidak terbaca." }))) as { ok: boolean; message?: string };
      if (!res.ok || !data.ok) {
        showToast(data.message ?? "Gagal menyimpan catatan.", "error");
        return;
      }
    setOpen(false);
    showToast(editId ? "Catatan diperbarui." : "Catatan disimpan.");
    router.refresh();
    } catch {
      showToast("Koneksi ke server terputus. Perubahan belum tersimpan.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function remove(row: LedgerRow) {
    if (!window.confirm(`Hapus catatan ${formatRupiah(row.amount)} (${row.category})? Tindakan ini permanen.`)) return;
    const res = await fetch("/api/admin/finance", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: row.kind, id: row.id }),
    });
    const data = (await res.json()) as { ok: boolean; message?: string };
    if (!data.ok) {
      showToast(data.message ?? "Gagal menghapus.", "error");
      return;
    }
    showToast("Catatan dihapus.");
    router.refresh();
  }

  return (
    <Card
      title={title}
      action={
        <button type="button" onClick={openCreate} className="btn btn-primary">
          <Plus aria-hidden="true" size={16} />
          Tambah
        </button>
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-plum-100 text-left">
              {["Tanggal", "Jenis", "Kategori", "Jumlah", "Catatan", "Aksi"].map((h) => (
                <th key={h} className="px-3 py-2 font-medium text-cocoa-500">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-plum-100">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-3 py-10 text-center text-sm text-cocoa-500">
                  {emptyLabel}
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id}>
                  <td className="px-3 py-3 text-xs text-cocoa-500">{new Date(row.date).toLocaleDateString("id-ID")}</td>
                  <td className="px-3 py-3 capitalize">{row.kind}</td>
                  <td className="px-3 py-3">
                    <span className="inline-flex items-center gap-2">
                      {row.category}
                      {row.isDemo ? <DemoBadge /> : null}
                    </span>
                  </td>
                  <td className="px-3 py-3 font-medium">{formatRupiah(row.amount)}</td>
                  <td className="px-3 py-3 text-xs text-cocoa-500">{row.note ?? "-"}</td>
                  <td className="px-3 py-3">
                    <div className="flex justify-end gap-1">
                      <button type="button" onClick={() => openEdit(row)} aria-label="Edit catatan" className="rounded-[6px] p-1.5 text-cocoa-600 hover:bg-plum-50">
                        <Pencil aria-hidden="true" size={15} />
                      </button>
                      <button type="button" onClick={() => remove(row)} aria-label="Hapus catatan" className="rounded-[6px] p-1.5 text-[#a83b3b] hover:bg-[#a83b3b]/5">
                        <Trash2 aria-hidden="true" size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={editId ? "Edit Catatan Kas" : "Catat Kas"}
        size="lg"
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} className="btn btn-ghost">Batal</button>
            <button type="button" onClick={save} disabled={busy} className="btn btn-primary">
              {busy ? "Menyimpan..." : "Simpan"}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          {kinds.length > 1 && !editId ? (
            <div>
              <label htmlFor="led-k" className="label">Jenis transaksi</label>
              <select
                id="led-k"
                value={form.kind}
                onChange={(e) => setForm({ ...form, kind: e.target.value as LedgerKind })}
                className="field"
              >
                {kinds.map((k) => (
                  <option key={k} value={k}>{KIND_LABEL[k]}</option>
                ))}
              </select>
            </div>
          ) : null}
          <Field id="led-d" label="Tanggal" type="date" value={form.date} onChange={(v) => setForm({ ...form, date: v })} required />
          <Field
            id="led-c"
            label="Kategori"
            value={form.category}
            onChange={(v) => setForm({ ...form, category: v })}
            hint="Contoh: Bahan Baku, Packing, Listrik, Modal awal."
            required
          />
          <div>
            <label htmlFor="led-a" className="label">
              Jumlah (Rupiah) <span className="text-[#a83b3b]">*</span>
            </label>
            <div className="flex items-center gap-2">
              <span className="text-sm text-cocoa-500">Rp</span>
              <input
                id="led-a"
                inputMode="numeric"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: formatThousands(e.target.value) })}
                placeholder="0"
                className="field"
              />
            </div>
            <p className="mt-1 text-xs text-cocoa-500">
              Hanya angka. Pemisah ribuan otomatis. Tersimpan sebagai {formatRupiah(parseThousands(form.amount))}.
            </p>
          </div>
          <Field id="led-n" label="Catatan (opsional)" value={form.note} onChange={(v) => setForm({ ...form, note: v })} />
        </div>
      </Dialog>
    </Card>
  );
}
