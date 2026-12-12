"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, ArrowUp, ArrowDown, ImageIcon } from "lucide-react";
import { Card } from "@/components/admin/admin-ui";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/auth/auth-form";
import { showToast } from "@/components/ui/toast";

export interface RunningImageRow {
  id: string;
  imageUrl: string;
  altText: string;
  speedSec: number;
  sortOrder: number;
  status: string;
}

export function RunningImageManager({ images }: { images: RunningImageRow[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [edit, setEdit] = useState<RunningImageRow | null>(null);
  const [form, setForm] = useState({ imageUrl: "", altText: "", speedSec: 30, status: "PUBLISHED" });
  const [busy, setBusy] = useState(false);

  function openCreate() {
    setEdit(null);
    setForm({ imageUrl: "", altText: "", speedSec: 30, status: "PUBLISHED" });
    setOpen(true);
  }

  function openEdit(row: RunningImageRow) {
    setEdit(row);
    setForm({ imageUrl: row.imageUrl, altText: row.altText, speedSec: row.speedSec, status: row.status });
    setOpen(true);
  }

  async function save() {
    setBusy(true);
    const res = await fetch("/api/admin/running-images", {
      method: edit ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(edit ? { id: edit.id, ...form, speedSec: Number(form.speedSec) } : { ...form, speedSec: Number(form.speedSec), sortOrder: images.length }),
    });
    const data = (await res.json()) as { ok: boolean; message?: string };
    setBusy(false);
    if (!data.ok) {
      showToast(data.message ?? "Gagal menyimpan gambar.", "error");
      return;
    }
    setOpen(false);
    showToast(edit ? "Gambar diperbarui." : "Gambar ditambahkan.");
    router.refresh();
  }

  async function remove(row: RunningImageRow) {
    if (!confirm("Hapus gambar ini dari running image?")) return;
    await fetch("/api/admin/running-images", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: row.id }),
    });
    showToast("Gambar dihapus.");
    router.refresh();
  }

  async function move(row: RunningImageRow, dir: -1 | 1) {
    const sorted = [...images].sort((a, b) => a.sortOrder - b.sortOrder);
    const index = sorted.findIndex((r) => r.id === row.id);
    const swap = sorted[index + dir];
    if (!swap) return;
    await Promise.all([
      fetch("/api/admin/running-images", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: row.id, sortOrder: swap.sortOrder }) }),
      fetch("/api/admin/running-images", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: swap.id, sortOrder: row.sortOrder }) }),
    ]);
    router.refresh();
  }

  return (
    <Card
      title="Running Image di Home"
      action={
        <button type="button" onClick={openCreate} className="btn btn-primary">
          <Plus aria-hidden="true" size={16} />
          Tambah
        </button>
      }
    >
      <p className="mb-3 text-xs text-cocoa-500">
        Deretan gambar bergerak horizontal otomatis, terus-menerus, dan berulang
        tanpa teks. Atur urutan dan kecepatan di sini. Perubahan langsung tampil
        di Home.
      </p>
      {images.length === 0 ? (
        <p className="text-sm text-cocoa-500">Belum ada gambar.</p>
      ) : (
        <ul className="space-y-2">
          {[...images]
            .sort((a, b) => a.sortOrder - b.sortOrder)
            .map((row, i) => (
              <li key={row.id} className="flex items-center gap-3 rounded-[8px] border border-plum-100 p-2">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[8px] bg-rose-blush">
                  {row.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={row.imageUrl} alt={row.altText || "Gambar"} className="h-full w-full object-cover" />
                  ) : (
                    <ImageIcon aria-hidden="true" size={18} className="text-plum-700" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-cocoa-700">{row.imageUrl || "(belum ada URL)"}</p>
                  <p className="text-xs text-cocoa-500">Kecepatan {row.speedSec}s - {row.status}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => move(row, -1)} disabled={i === 0} aria-label="Naikkan" className="rounded-[6px] p-1.5 text-cocoa-500 hover:bg-plum-50 disabled:opacity-30">
                    <ArrowUp aria-hidden="true" size={16} />
                  </button>
                  <button type="button" onClick={() => move(row, 1)} disabled={i === images.length - 1} aria-label="Turunkan" className="rounded-[6px] p-1.5 text-cocoa-500 hover:bg-plum-50 disabled:opacity-30">
                    <ArrowDown aria-hidden="true" size={16} />
                  </button>
                  <button type="button" onClick={() => openEdit(row)} className="rounded-[6px] px-2 py-1 text-xs text-plum-700 hover:bg-plum-50">
                    Edit
                  </button>
                  <button type="button" onClick={() => remove(row)} aria-label="Hapus" className="rounded-[6px] p-1.5 text-[#a83b3b] hover:bg-[#a83b3b]/5">
                    <Trash2 aria-hidden="true" size={16} />
                  </button>
                </div>
              </li>
            ))}
        </ul>
      )}

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={edit ? "Edit Gambar" : "Tambah Gambar"}
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} className="btn btn-ghost">Batal</button>
            <button type="button" onClick={save} disabled={busy} className="btn btn-primary">{busy ? "Menyimpan..." : "Simpan"}</button>
          </>
        }
      >
        <div className="space-y-4">
          <Field id="img" label="URL gambar" value={form.imageUrl} onChange={(v) => setForm({ ...form, imageUrl: v })} hint="Tempel tautan gambar (https). Kosongkan untuk placeholder." />
          <Field id="alt" label="Teks alternatif" value={form.altText} onChange={(v) => setForm({ ...form, altText: v })} />
          <Field id="spd" label="Kecepatan animasi (detik)" value={String(form.speedSec)} onChange={(v) => setForm({ ...form, speedSec: Number(v) || 30 })} hint="5 sampai 120 detik. Angka lebih besar berarti lebih lambat." />
          <div>
            <label htmlFor="st" className="label">Status</label>
            <select id="st" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="field">
              <option value="PUBLISHED">Published</option>
              <option value="DRAFT">Draft</option>
            </select>
          </div>
        </div>
      </Dialog>
    </Card>
  );
}
