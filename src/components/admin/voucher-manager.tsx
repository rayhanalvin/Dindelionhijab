"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Power } from "lucide-react";
import { Card, DataTable, EmptyRow } from "@/components/admin/admin-ui";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/auth/auth-form";
import { StatusBadge } from "@/components/ui/badges";
import { showToast } from "@/components/ui/toast";
import { formatDateShort, formatRupiah } from "@/lib/format";

export interface VoucherRow {
  id: string;
  code: string;
  type: "PERSEN" | "NOMINAL";
  value: number;
  minSpend: number;
  quota?: number;
  usedCount: number;
  scope: "PUBLIK" | "AKUN_TERTENTU";
  startAt: string;
  endAt: string;
  isActive: boolean;
}

export function VoucherManager({ vouchers }: { vouchers: VoucherRow[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    code: "",
    type: "PERSEN" as "PERSEN" | "NOMINAL",
    value: "",
    minSpend: "0",
    quota: "",
    scope: "PUBLIK" as "PUBLIK" | "AKUN_TERTENTU",
    startAt: "",
    endAt: "",
  });

  async function save() {
    if (!form.code.trim() || !form.value || !form.startAt || !form.endAt) {
      showToast("Kode, nilai, dan periode voucher wajib diisi.", "error");
      return;
    }
    setBusy(true);
    const res = await fetch("/api/admin/vouchers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: form.code,
        type: form.type,
        value: Number(form.value),
        minSpend: Number(form.minSpend) || 0,
        quota: form.quota ? Number(form.quota) : null,
        scope: form.scope,
        startAt: form.startAt,
        endAt: form.endAt,
        isActive: true,
      }),
    });
    const data = (await res.json()) as { ok: boolean; message?: string; fieldErrors?: Record<string, string> };
    setBusy(false);
    if (!data.ok) {
      showToast(data.fieldErrors?.code ?? data.message ?? "Gagal menyimpan voucher.", "error");
      return;
    }
    setOpen(false);
    showToast("Voucher ditambahkan.");
    router.refresh();
  }

  async function toggle(row: VoucherRow) {
    const res = await fetch("/api/admin/vouchers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ voucherId: row.id, isActive: !row.isActive }),
    });
    const data = (await res.json()) as { ok: boolean; message?: string };
    showToast(data.ok ? (row.isActive ? "Voucher dinonaktifkan." : "Voucher diaktifkan.") : (data.message ?? "Gagal."), data.ok ? "success" : "error");
    router.refresh();
  }

  return (
    <Card
      title="Voucher"
      action={
        <button type="button" onClick={() => setOpen(true)} className="btn btn-primary">
          <Plus aria-hidden="true" size={16} />
          Tambah
        </button>
      }
    >
      <DataTable head={["Kode", "Tipe", "Nilai", "Min Belanja", "Kuota", "Cakupan", "Status", "Aksi"]}>
        {vouchers.length === 0 ? (
          <EmptyRow colSpan={8} label="Belum ada voucher." />
        ) : (
          vouchers.map((v) => (
            <tr key={v.id}>
              <td className="px-3 py-3 font-mono text-xs">{v.code}</td>
              <td className="px-3 py-3">{v.type === "NOMINAL" ? "Nominal" : "Persen"}</td>
              <td className="px-3 py-3">{v.type === "NOMINAL" ? formatRupiah(v.value) : `${v.value}%`}</td>
              <td className="px-3 py-3">{formatRupiah(v.minSpend)}</td>
              <td className="px-3 py-3">{v.quota !== undefined ? `${v.usedCount} / ${v.quota}` : "Tanpa batas"}</td>
              <td className="px-3 py-3">
                <StatusBadge label={v.scope === "PUBLIK" ? "Publik" : "Khusus akun"} tone={v.scope === "PUBLIK" ? "neutral" : "brand"} />
              </td>
              <td className="px-3 py-3">
                <StatusBadge label={v.isActive ? "Aktif" : "Nonaktif"} tone={v.isActive ? "success" : "neutral"} />
              </td>
              <td className="px-3 py-3">
                <button type="button" onClick={() => toggle(v)} className="flex items-center gap-1 text-xs text-plum-700 underline">
                  <Power aria-hidden="true" size={14} />
                  {v.isActive ? "Nonaktifkan" : "Aktifkan"}
                </button>
              </td>
            </tr>
          ))
        )}
      </DataTable>
      <p className="mt-3 text-xs text-cocoa-500">Voucher dengan kuota habis ditolak saat checkout.</p>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Tambah Voucher"
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} className="btn btn-ghost">Batal</button>
            <button type="button" onClick={save} disabled={busy} className="btn btn-primary">{busy ? "Menyimpan..." : "Simpan"}</button>
          </>
        }
      >
        <div className="space-y-4">
          <Field id="vc" label="Kode voucher" value={form.code} onChange={(v) => setForm({ ...form, code: v.toUpperCase() })} required />
          <div>
            <label htmlFor="vt" className="label">Tipe</label>
            <select id="vt" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as "PERSEN" | "NOMINAL" })} className="field">
              <option value="PERSEN">Persen (%)</option>
              <option value="NOMINAL">Nominal (Rp)</option>
            </select>
          </div>
          <Field id="vv" label="Nilai" value={form.value} onChange={(v) => setForm({ ...form, value: v })} hint="Angka persen atau rupiah tanpa titik." required />
          <Field id="vm" label="Minimal belanja" value={form.minSpend} onChange={(v) => setForm({ ...form, minSpend: v })} />
          <Field id="vq" label="Kuota (opsional)" value={form.quota} onChange={(v) => setForm({ ...form, quota: v })} hint="Kosongkan bila tanpa batas." />
          <div>
            <label htmlFor="vsc" className="label">Cakupan</label>
            <select id="vsc" value={form.scope} onChange={(e) => setForm({ ...form, scope: e.target.value as "PUBLIK" | "AKUN_TERTENTU" })} className="field">
              <option value="PUBLIK">Publik</option>
              <option value="AKUN_TERTENTU">Khusus akun</option>
            </select>
          </div>
          <Field id="vs" label="Tanggal mulai" type="date" value={form.startAt} onChange={(v) => setForm({ ...form, startAt: v })} required />
          <Field id="ve" label="Tanggal selesai" type="date" value={form.endAt} onChange={(v) => setForm({ ...form, endAt: v })} required />
        </div>
      </Dialog>
    </Card>
  );
}

export function formatVoucherPeriod(startAt: string, endAt: string) {
  return `${formatDateShort(startAt)} sampai ${formatDateShort(endAt)}`;
}
