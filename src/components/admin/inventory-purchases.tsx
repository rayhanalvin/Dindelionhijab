"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { Dropdown } from "@/components/ui/dropdown";
import { Field } from "@/components/auth/auth-form";
import { showToast } from "@/components/ui/toast";
import { formatRupiah } from "@/lib/format";

export interface PurchaseRow {
  id: string;
  variantId: string;
  productName: string;
  colorName: string;
  sku: string;
  qty: number;
  hppPerUnit: number;
  totalCost: number;
  date: string;
  note: string;
}
export interface VariantOption {
  id: string;
  productName: string;
  colorName: string;
  sku: string;
}

/**
 * Form dan tabel Modal Persediaan / Persediaan Barang (Bab 6 bagian W).
 * Total modal dihitung otomatis = jumlah barang x HPP per unit. Menambah data
 * menambah stok siap dan mencatat StockMovement MASUK melalui server.
 */
export function InventoryPurchases({
  purchases,
  variants,
  title = "Modal Persediaan",
}: {
  purchases: PurchaseRow[];
  variants: VariantOption[];
  title?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [variantId, setVariantId] = useState(variants[0]?.id ?? "");
  const [qty, setQty] = useState("1");
  const [hpp, setHpp] = useState("0");
  const [date, setDate] = useState("");
  const [note, setNote] = useState("");

  const total = (Number(qty) || 0) * (Number(hpp) || 0);

  function openCreate() {
    setEditId(null);
    setVariantId(variants[0]?.id ?? "");
    setQty("1");
    setHpp("0");
    setDate("");
    setNote("");
    setOpen(true);
  }

  function openEdit(row: PurchaseRow) {
    setEditId(row.id);
    setVariantId(row.variantId);
    setQty(String(row.qty));
    setHpp(String(row.hppPerUnit));
    setDate(row.date.slice(0, 10));
    setNote(row.note);
    setOpen(true);
  }

  async function save() {
    setBusy(true);
    const res = await fetch("/api/admin/inventory", {
      method: editId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editId ?? undefined,
        variantId,
        qty: Number(qty),
        hppPerUnit: Number(hpp),
        date: date || undefined,
        note,
      }),
    });
    const data = (await res.json()) as { ok: boolean; message?: string };
    setBusy(false);
    if (!data.ok) {
      showToast(data.message ?? "Gagal menyimpan.", "error");
      return;
    }
    showToast(editId ? "Persediaan diperbarui." : "Persediaan ditambahkan.");
    setOpen(false);
    router.refresh();
  }

  async function remove(id: string) {
    if (!window.confirm("Hapus data persediaan ini? Stok akan dikurangi kembali.")) return;
    const res = await fetch("/api/admin/inventory", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    const data = (await res.json()) as { ok: boolean; message?: string };
    if (!data.ok) {
      showToast(data.message ?? "Gagal menghapus.", "error");
      return;
    }
    showToast("Persediaan dihapus.");
    router.refresh();
  }

  return (
    <>
      <div className="mb-4 flex justify-end">
        <button type="button" onClick={openCreate} disabled={variants.length === 0} className="btn btn-primary">
          <Plus aria-hidden="true" size={16} />
          Tambah {title}
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-plum-100 text-left">
              {["Produk", "Warna", "SKU", "Jumlah", "HPP/unit", "Total Modal", "Tanggal", "Aksi"].map((h) => (
                <th key={h} className="px-3 py-2 font-medium text-cocoa-500">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-plum-100">
            {purchases.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-3 py-10 text-center text-sm text-cocoa-500">
                  Belum ada data persediaan.
                </td>
              </tr>
            ) : (
              purchases.map((p) => (
                <tr key={p.id}>
                  <td className="px-3 py-2">{p.productName}</td>
                  <td className="px-3 py-2">{p.colorName}</td>
                  <td className="px-3 py-2 font-mono text-xs">{p.sku}</td>
                  <td className="px-3 py-2">{p.qty}</td>
                  <td className="px-3 py-2">{formatRupiah(p.hppPerUnit)}</td>
                  <td className="px-3 py-2 font-medium">{formatRupiah(p.totalCost)}</td>
                  <td className="px-3 py-2 text-xs text-cocoa-500">{new Date(p.date).toLocaleDateString("id-ID")}</td>
                  <td className="px-3 py-2">
                    <div className="flex justify-end gap-2">
                      <button type="button" onClick={() => openEdit(p)} aria-label="Edit" className="rounded-[8px] p-1.5 text-cocoa-600 hover:bg-plum-50">
                        <Pencil aria-hidden="true" size={15} />
                      </button>
                      <button type="button" onClick={() => remove(p.id)} aria-label="Hapus" className="rounded-[8px] p-1.5 text-[#a83b3b] hover:bg-[#a83b3b]/5">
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
        title={`${editId ? "Edit" : "Tambah"} ${title}`}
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
          <Dropdown
            label="Produk dan warna (wajib)"
            value={variantId}
            onChange={setVariantId}
            options={variants.map((v) => ({ value: v.id, label: `${v.productName} - ${v.colorName} (${v.sku})` }))}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="qty" label="Jumlah barang (wajib)" type="number" value={qty} onChange={setQty} />
            <Field id="hpp" label="HPP per unit (wajib)" type="number" value={hpp} onChange={setHpp} hint="Harga pokok per unit, dalam Rupiah." />
          </div>
          <p className="rounded-[8px] border border-plum-100 bg-plum-50 px-3 py-2 text-sm">
            Total modal persediaan: <strong>{formatRupiah(total)}</strong>
          </p>
          <Field id="date" label="Tanggal (opsional)" type="date" value={date} onChange={setDate} />
          <Field id="note" label="Catatan (opsional)" value={note} onChange={setNote} />
        </div>
      </Dialog>
    </>
  );
}
