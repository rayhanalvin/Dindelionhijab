"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { Card } from "@/components/admin/admin-ui";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/auth/auth-form";
import { showToast } from "@/components/ui/toast";

export interface CampaignRow {
  id: string;
  name: string;
  type: string;
  description: string | null;
  startAt: string;
  endAt: string;
  isActive: boolean;
}

export function CampaignManager({ campaigns }: { campaigns: CampaignRow[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", type: "Promo", description: "", startAt: "", endAt: "" });
  const [busy, setBusy] = useState(false);

  async function save() {
    if (!form.name.trim() || !form.startAt || !form.endAt) {
      showToast("Nama, tanggal mulai, dan tanggal selesai wajib diisi.", "error");
      return;
    }
    setBusy(true);
    const res = await fetch("/api/admin/campaigns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, isActive: true }),
    });
    const data = (await res.json()) as { ok: boolean; message?: string };
    setBusy(false);
    if (!data.ok) {
      showToast(data.message ?? "Gagal menyimpan campaign.", "error");
      return;
    }
    setOpen(false);
    setForm({ name: "", type: "Promo", description: "", startAt: "", endAt: "" });
    showToast("Campaign ditambahkan.");
    router.refresh();
  }

  async function remove(id: string) {
    if (!confirm("Hapus campaign ini?")) return;
    await fetch("/api/admin/campaigns", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    showToast("Campaign dihapus.");
    router.refresh();
  }

  return (
    <Card
      title="Campaign"
      action={
        <button type="button" onClick={() => setOpen(true)} className="btn btn-primary">
          <Plus aria-hidden="true" size={16} />
          Tambah
        </button>
      }
    >
      {campaigns.length === 0 ? (
        <p className="text-sm text-cocoa-500">Belum ada campaign.</p>
      ) : (
        <ul className="space-y-2">
          {campaigns.map((c) => (
            <li key={c.id} className="flex items-center gap-3 rounded-[8px] border border-plum-100 p-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-cocoa-800">{c.name}</p>
                <p className="text-xs text-cocoa-500">
                  {c.type} - {new Date(c.startAt).toLocaleDateString("id-ID")} sampai {new Date(c.endAt).toLocaleDateString("id-ID")}
                </p>
              </div>
              <button type="button" onClick={() => remove(c.id)} aria-label="Hapus" className="rounded-[6px] p-1.5 text-[#a83b3b] hover:bg-[#a83b3b]/5">
                <Trash2 aria-hidden="true" size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Tambah Campaign"
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} className="btn btn-ghost">Batal</button>
            <button type="button" onClick={save} disabled={busy} className="btn btn-primary">{busy ? "Menyimpan..." : "Simpan"}</button>
          </>
        }
      >
        <div className="space-y-4">
          <Field id="cn" label="Nama campaign" value={form.name} onChange={(v) => setForm({ ...form, name: v })} required />
          <Field id="ct" label="Jenis" value={form.type} onChange={(v) => setForm({ ...form, type: v })} hint="Contoh Promo, Bundling, Content." />
          <Field id="cd" label="Deskripsi" value={form.description} onChange={(v) => setForm({ ...form, description: v })} />
          <Field id="cs" label="Tanggal mulai" type="date" value={form.startAt} onChange={(v) => setForm({ ...form, startAt: v })} required />
          <Field id="ce" label="Tanggal selesai" type="date" value={form.endAt} onChange={(v) => setForm({ ...form, endAt: v })} required />
        </div>
      </Dialog>
    </Card>
  );
}
