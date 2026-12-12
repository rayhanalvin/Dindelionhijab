"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeftRight } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { Dropdown } from "@/components/ui/dropdown";
import { Field } from "@/components/auth/auth-form";
import { showToast } from "@/components/ui/toast";

export interface VariantOption {
  id: string;
  productName: string;
  colorName: string;
  sku: string;
  stokSiap: number;
}

const DIRECTIONS = [
  { value: "MASUK", label: "Stok Masuk" },
  { value: "KELUAR", label: "Stok Keluar" },
  { value: "CACAT", label: "Tandai Cacat" },
];

/**
 * Penyesuaian stok manual: stok masuk, keluar, atau cacat (Bab 6 bagian W).
 * Setiap perubahan tercatat StockMovement dan menyesuaikan kolom varian.
 */
export function StockAdjuster({ variants }: { variants: VariantOption[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [variantId, setVariantId] = useState(variants[0]?.id ?? "");
  const [direction, setDirection] = useState("MASUK");
  const [qty, setQty] = useState("1");
  const [note, setNote] = useState("");

  const selected = variants.find((v) => v.id === variantId);

  async function save() {
    setBusy(true);
    const res = await fetch("/api/admin/stock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ variantId, direction, qty: Number(qty), note }),
    });
    const data = (await res.json()) as { ok: boolean; message?: string };
    setBusy(false);
    if (!data.ok) {
      showToast(data.message ?? "Gagal menyimpan.", "error");
      return;
    }
    showToast("Stok disesuaikan.");
    setOpen(false);
    router.refresh();
  }

  return (
    <>
      <div className="mb-4 flex justify-end">
        <button type="button" onClick={() => setOpen(true)} disabled={variants.length === 0} className="btn btn-primary">
          <ArrowLeftRight aria-hidden="true" size={16} />
          Penyesuaian Stok
        </button>
      </div>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Penyesuaian Stok"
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
            options={variants.map((v) => ({ value: v.id, label: `${v.productName} - ${v.colorName} (stok ${v.stokSiap})` }))}
          />
          <Dropdown label="Jenis penyesuaian (wajib)" value={direction} onChange={setDirection} options={DIRECTIONS} />
          <Field id="adj-qty" label="Jumlah (wajib)" type="number" value={qty} onChange={setQty} />
          <Field id="adj-note" label="Catatan (opsional)" value={note} onChange={setNote} />
          {selected ? (
            <p className="text-xs text-cocoa-500">
              Stok siap saat ini {selected.stokSiap} unit. Perubahan tercatat di Riwayat Persediaan.
            </p>
          ) : null}
        </div>
      </Dialog>
    </>
  );
}
