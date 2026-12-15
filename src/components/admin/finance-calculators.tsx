"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Card, DataTable, EmptyRow, TableActions } from "@/components/admin/admin-ui";
import { Field } from "@/components/auth/auth-form";
import { showToast } from "@/components/ui/toast";
import { formatDateTime, formatRupiah } from "@/lib/format";

export interface HppVariantOption {
  id: string;
  productName: string;
  colorName: string;
  sku: string;
}

export interface HppHistoryRow {
  id: string;
  variantId: string;
  variantName: string;
  sku: string;
  hppUnit: number;
  qty: number;
  costMaterial: number;
  costLabel: number;
  costHangtag: number;
  costPackaging: number;
  costSewing: number;
  sewingMode: "UNIT" | "BATCH";
  costOther: number;
  marginPercent: number;
  sellingPrice: number;
  profitPerUnit: number;
  note: string | null;
  recordedAt: string;
}

export function HppCalculator({ variants, history }: { variants: HppVariantOption[]; history: HppHistoryRow[] }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [variantId, setVariantId] = useState(variants[0]?.id ?? "");
  const [material, setMaterial] = useState("0");
  const [label, setLabel] = useState("0");
  const [hangtag, setHangtag] = useState("0");
  const [packaging, setPackaging] = useState("0");
  const [sewing, setSewing] = useState("0");
  const [sewingMode, setSewingMode] = useState<"UNIT" | "BATCH">("BATCH");
  const [other, setOther] = useState("0");
  const [qty, setQty] = useState("1");
  const [margin, setMargin] = useState("50");
  const [note, setNote] = useState("");
  const [applyToVariant, setApplyToVariant] = useState(true);
  const [busy, setBusy] = useState(false);

  const qtyValue = Number(qty);
  const costValues = [material, label, hangtag, packaging, sewing, other].map(Number);
  const validQty = Number.isInteger(qtyValue) && qtyValue > 0;
  const validCosts = costValues.every((value) => Number.isFinite(value) && value >= 0);
  const marginValue = Number(margin);
  const validMargin = Number.isFinite(marginValue) && marginValue >= 0 && marginValue <= 95;
  const sewingTotal = validCosts ? (sewingMode === "UNIT" ? (Number(sewing) || 0) * qtyValue : Number(sewing) || 0) : 0;
  const totalCost = validCosts
    ? costValues.slice(0, 4).reduce((sum, value) => sum + value, 0) + sewingTotal + (Number(other) || 0)
    : 0;
  const hpp = validQty && validCosts ? Math.round(totalCost / qtyValue) : null;
  const price = hpp !== null && validMargin ? Math.round(hpp / (1 - marginValue / 100)) : null;
  const profit = price === null || hpp === null ? null : price - hpp;

  function reset() {
    setEditingId(null);
    setVariantId(variants[0]?.id ?? "");
    setMaterial("0"); setLabel("0"); setHangtag("0"); setPackaging("0"); setSewing("0");
    setSewingMode("BATCH"); setOther("0"); setQty("1"); setMargin("50"); setNote(""); setApplyToVariant(true);
  }

  function edit(row: HppHistoryRow) {
    setEditingId(row.id);
    setVariantId(row.variantId);
    setMaterial(String(row.costMaterial)); setLabel(String(row.costLabel)); setHangtag(String(row.costHangtag));
    setPackaging(String(row.costPackaging)); setSewing(String(row.costSewing)); setSewingMode(row.sewingMode);
    setOther(String(row.costOther)); setQty(String(row.qty)); setMargin(String(row.marginPercent)); setNote(row.note ?? "");
    setApplyToVariant(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function remove(id: string) {
    if (!window.confirm("Hapus riwayat perhitungan HPP ini?")) return;
    const res = await fetch("/api/admin/hpp", {
      method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }),
    });
    const data = (await res.json()) as { ok: boolean; message?: string };
    if (!data.ok) { showToast(data.message ?? "Gagal menghapus HPP.", "error"); return; }
    if (editingId === id) reset();
    showToast("Riwayat HPP dihapus.");
    router.refresh();
  }

  async function save() {
    if (!variantId) { showToast("Pilih produk atau SKU.", "error"); return; }
    if (!validQty || !validCosts || !validMargin) { showToast("Periksa jumlah unit, biaya, dan margin.", "error"); return; }
    setBusy(true);
    const payload = {
      id: editingId ?? undefined,
      variantId,
      qty: qtyValue,
      costMaterial: Number(material), costLabel: Number(label), costHangtag: Number(hangtag),
      costPackaging: Number(packaging), costSewing: Number(sewing), sewingMode,
      costOther: Number(other), marginPercent: marginValue, note: note || undefined, applyToVariant,
    };
    const res = await fetch("/api/admin/hpp", {
      method: editingId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
    });
    const data = (await res.json()) as { ok: boolean; message?: string };
    setBusy(false);
    if (!data.ok) { showToast(data.message ?? "Gagal menyimpan HPP.", "error"); return; }
    showToast(editingId ? "Perhitungan HPP diperbarui." : "Perhitungan HPP disimpan.");
    reset();
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <Card title={editingId ? "Edit Perhitungan HPP" : "HPP & Pricing Calculator"}>
        {variants.length === 0 ? (
          <p className="rounded-[8px] border border-plum-100 bg-plum-50 px-3 py-3 text-sm text-cocoa-600">
            Belum ada produk/SKU. Tambahkan produk terlebih dahulu untuk dapat menerapkan HPP.
          </p>
        ) : null}
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="label" htmlFor="hpp-variant">Produk / SKU</label>
            <select id="hpp-variant" className="field" value={variantId} onChange={(event) => setVariantId(event.target.value)}>
              {variants.map((variant) => (
                <option key={variant.id} value={variant.id}>{variant.productName} - {variant.colorName} ({variant.sku})</option>
              ))}
            </select>
          </div>
          <Field id="hpp-qty" label="Jumlah unit" type="number" value={qty} onChange={setQty} hint="Jumlah produksi/batch." />
          <Field id="hpp-margin" label="Margin target (%)" type="number" value={margin} onChange={setMargin} hint="0 - 95%." />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field id="hpp-material" label="Biaya kain/material (batch)" type="number" value={material} onChange={setMaterial} />
          <Field id="hpp-label" label="Biaya label (batch)" type="number" value={label} onChange={setLabel} />
          <Field id="hpp-hangtag" label="Biaya hangtag (batch)" type="number" value={hangtag} onChange={setHangtag} />
          <Field id="hpp-packaging" label="Biaya packaging (batch)" type="number" value={packaging} onChange={setPackaging} />
          <Field id="hpp-sewing" label="Biaya konveksi/jahit" type="number" value={sewing} onChange={setSewing} />
          <div>
            <label className="label" htmlFor="hpp-sewing-mode">Jenis biaya jahit</label>
            <select id="hpp-sewing-mode" className="field" value={sewingMode} onChange={(event) => setSewingMode(event.target.value as "UNIT" | "BATCH")}>
              <option value="BATCH">Per batch</option>
              <option value="UNIT">Per unit</option>
            </select>
          </div>
          <Field id="hpp-other" label="Biaya lain (batch)" type="number" value={other} onChange={setOther} />
          <div className="sm:col-span-2">
            <label className="label" htmlFor="hpp-note">Catatan</label>
            <input id="hpp-note" className="field" value={note} onChange={(event) => setNote(event.target.value)} placeholder="Mis. kalkulasi produksi Desember" />
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <p className="rounded-[8px] border border-plum-100 bg-plum-50 px-3 py-3 text-sm">Total biaya batch: <strong>{formatRupiah(totalCost)}</strong></p>
          <p className="rounded-[8px] border border-plum-100 bg-plum-50 px-3 py-3 text-sm">HPP per unit: <strong>{hpp === null ? "Tidak valid" : formatRupiah(hpp)}</strong></p>
          <p className="rounded-[8px] border border-plum-100 bg-plum-50 px-3 py-3 text-sm">Harga jual disarankan: <strong>{price === null ? "Tidak valid" : formatRupiah(price)}</strong></p>
          <p className="rounded-[8px] border border-plum-100 bg-plum-50 px-3 py-3 text-sm">Estimasi laba/unit: <strong>{profit === null ? "Tidak valid" : formatRupiah(profit)}</strong></p>
        </div>

        <label className="mt-4 flex items-center gap-2 text-sm text-cocoa-700">
          <input type="checkbox" checked={applyToVariant} onChange={(event) => setApplyToVariant(event.target.checked)} />
          Terapkan harga jual langsung ke produk/SKU yang dipilih
        </label>
        <div className="mt-4 flex gap-2">
          <button type="button" className="button" disabled={busy || variants.length === 0} onClick={save}>{busy ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Simpan HPP"}</button>
          {editingId ? <button type="button" className="button-secondary" onClick={reset}>Batal Edit</button> : null}
        </div>
      </Card>

      <Card title="Riwayat Perhitungan HPP">
        <DataTable head={["Tanggal", "Produk / SKU", "Qty", "HPP/unit", "Harga", "Margin", "Laba/unit", "Aksi"]}>
          {history.length === 0 ? (
            <EmptyRow colSpan={8} label="Belum ada perhitungan HPP tersimpan." />
          ) : history.map((row) => (
            <tr key={row.id}>
              <td className="px-3 py-3 text-xs text-cocoa-500">{formatDateTime(row.recordedAt)}</td>
              <td className="px-3 py-3"><span className="font-medium">{row.variantName}</span><br /><span className="text-xs text-cocoa-500">{row.sku}</span></td>
              <td className="px-3 py-3">{row.qty}</td>
              <td className="px-3 py-3">{formatRupiah(row.hppUnit)}</td>
              <td className="px-3 py-3">{formatRupiah(row.sellingPrice)}</td>
              <td className="px-3 py-3">{row.marginPercent}%</td>
              <td className="px-3 py-3">{formatRupiah(row.profitPerUnit)}</td>
              <td className="px-3 py-3"><TableActions><button type="button" className="button-secondary" onClick={() => edit(row)}>Edit</button><button type="button" className="button-secondary text-error" onClick={() => remove(row.id)}>Hapus</button></TableActions></td>
            </tr>
          ))}
        </DataTable>
      </Card>
    </div>
  );
}

/**
 * Pricing Calculator memakai HPP tersimpan dari tab HPP Calculator, sehingga
 * admin dapat mengubah HPP dan margin lalu melihat rekomendasi harga serta laba.
 */
export function PricingCalculator({ history }: { history: HppHistoryRow[] }) {
  const [selectedId, setSelectedId] = useState(history[0]?.id ?? "");
  const [margin, setMargin] = useState("50");
  const selected = history.find((row) => row.id === selectedId);
  const hpp = selected?.hppUnit ?? 0;
  const marginValue = Number(margin);
  const validMargin = Number.isFinite(marginValue) && marginValue >= 0 && marginValue <= 95;
  const price = validMargin ? Math.round(hpp / (1 - marginValue / 100)) : null;
  const profit = price === null ? null : price - hpp;
  return (
    <Card title="Pricing Calculator">
      {history.length === 0 ? (
        <p className="mb-4 rounded-[8px] border border-plum-100 bg-plum-50 px-3 py-3 text-sm text-cocoa-600">
          Belum ada perhitungan HPP tersimpan. Simpan HPP di tab HPP Calculator lebih dulu.
        </p>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="label" htmlFor="p-hpp-source">Sumber HPP</label>
          <select id="p-hpp-source" className="field" value={selectedId} onChange={(event) => setSelectedId(event.target.value)}>
            {history.map((row) => (
              <option key={row.id} value={row.id}>{row.variantName} ({row.sku}) - {formatRupiah(row.hppUnit)}</option>
            ))}
          </select>
        </div>
        <Field id="p-hpp-info" label="HPP per unit" type="number" value={String(hpp)} onChange={() => undefined} disabled />
        <Field id="p-margin" label="Margin target (%)" type="number" value={margin} onChange={setMargin} hint="0 - 95%." />
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <p className="rounded-[8px] border border-plum-100 bg-plum-50 px-3 py-2 text-sm">Harga jual disarankan: <strong>{price === null ? "Input tidak valid" : formatRupiah(price)}</strong></p>
        <p className="rounded-[8px] border border-plum-100 bg-plum-50 px-3 py-2 text-sm">Laba per unit: <strong>{profit === null ? "Belum dapat dihitung" : formatRupiah(profit)}</strong></p>
      </div>
    </Card>
  );
}
