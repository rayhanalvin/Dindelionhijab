"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { Card } from "@/components/admin/admin-ui";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/auth/auth-form";
import { StatusBadge } from "@/components/ui/badges";
import { showToast } from "@/components/ui/toast";

export interface SlideRow {
  id: string;
  imageUrl: string;
  headline: string;
  subheadline: string;
  ctaLabel: string;
  ctaUrl: string;
  durationSec: number;
  sortOrder: number;
  status: string;
}

export function CarouselManager({ slides }: { slides: SlideRow[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [edit, setEdit] = useState<SlideRow | null>(null);
  const [form, setForm] = useState({ imageUrl: "", headline: "", subheadline: "", ctaLabel: "", ctaUrl: "", durationSec: 5, status: "PUBLISHED" });
  const [busy, setBusy] = useState(false);

  function openCreate() {
    setEdit(null);
    setForm({ imageUrl: "", headline: "", subheadline: "", ctaLabel: "", ctaUrl: "", durationSec: 5, status: "PUBLISHED" });
    setOpen(true);
  }

  function openEdit(row: SlideRow) {
    setEdit(row);
    setForm({ imageUrl: row.imageUrl, headline: row.headline, subheadline: row.subheadline, ctaLabel: row.ctaLabel, ctaUrl: row.ctaUrl, durationSec: row.durationSec, status: row.status });
    setOpen(true);
  }

  async function save() {
    if (!form.headline.trim() || !form.ctaLabel.trim() || !form.ctaUrl.trim()) {
      showToast("Headline, label CTA, dan tautan CTA wajib diisi.", "error");
      return;
    }
    setBusy(true);
    const res = await fetch("/api/admin/hero-slides", {
      method: edit ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(edit ? { id: edit.id, ...form, durationSec: Number(form.durationSec) } : { ...form, durationSec: Number(form.durationSec), sortOrder: slides.length }),
    });
    const data = (await res.json()) as { ok: boolean; message?: string };
    setBusy(false);
    if (!data.ok) {
      showToast(data.message ?? "Gagal menyimpan slide.", "error");
      return;
    }
    setOpen(false);
    showToast(edit ? "Slide diperbarui." : "Slide ditambahkan.");
    router.refresh();
  }

  async function remove(row: SlideRow) {
    if (!confirm("Hapus slide ini?")) return;
    await fetch("/api/admin/hero-slides", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: row.id }) });
    showToast("Slide dihapus.");
    router.refresh();
  }

  return (
    <Card
      title="Carousel Home"
      action={
        <button type="button" onClick={openCreate} className="btn btn-primary">
          <Plus aria-hidden="true" size={16} />
          Tambah
        </button>
      }
    >
      <p className="mb-3 text-xs text-cocoa-500">
        Slide otomatis berganti sesuai durasi. Maksimal 6 slide Published.
      </p>
      {slides.length === 0 ? (
        <p className="text-sm text-cocoa-500">Belum ada slide.</p>
      ) : (
        <ul className="space-y-2">
          {slides.map((row) => (
            <li key={row.id} className="flex items-center gap-3 rounded-[8px] border border-plum-100 p-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-cocoa-800">{row.headline}</p>
                <p className="truncate text-xs text-cocoa-500">{row.ctaLabel} ke {row.ctaUrl} - {row.durationSec}s</p>
              </div>
              <StatusBadge label={row.status === "PUBLISHED" ? "Published" : "Draft"} tone={row.status === "PUBLISHED" ? "success" : "neutral"} />
              <button type="button" onClick={() => openEdit(row)} className="rounded-[6px] px-2 py-1 text-xs text-plum-700 hover:bg-plum-50">Edit</button>
              <button type="button" onClick={() => remove(row)} aria-label="Hapus" className="rounded-[6px] p-1.5 text-[#a83b3b] hover:bg-[#a83b3b]/5">
                <Trash2 aria-hidden="true" size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={edit ? "Edit Slide" : "Tambah Slide"}
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} className="btn btn-ghost">Batal</button>
            <button type="button" onClick={save} disabled={busy} className="btn btn-primary">{busy ? "Menyimpan..." : "Simpan"}</button>
          </>
        }
      >
        <div className="space-y-4">
          <Field id="sh" label="Headline" value={form.headline} onChange={(v) => setForm({ ...form, headline: v })} required />
          <Field id="ss" label="Subheadline" value={form.subheadline} onChange={(v) => setForm({ ...form, subheadline: v })} />
          <Field id="si" label="URL gambar (opsional)" value={form.imageUrl} onChange={(v) => setForm({ ...form, imageUrl: v })} />
          <Field id="scl" label="Label CTA" value={form.ctaLabel} onChange={(v) => setForm({ ...form, ctaLabel: v })} required />
          <Field id="scu" label="Tautan CTA" value={form.ctaUrl} onChange={(v) => setForm({ ...form, ctaUrl: v })} required hint="Contoh /explore atau /explore/collections." />
          <Field id="sd" label="Durasi (detik)" value={String(form.durationSec)} onChange={(v) => setForm({ ...form, durationSec: Number(v) || 5 })} hint="3 sampai 10 detik." />
          <div>
            <label htmlFor="sst" className="label">Status</label>
            <select id="sst" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="field">
              <option value="PUBLISHED">Published</option>
              <option value="DRAFT">Draft</option>
            </select>
          </div>
        </div>
      </Dialog>
    </Card>
  );
}
