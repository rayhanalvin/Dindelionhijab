"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { Card } from "@/components/admin/admin-ui";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/auth/auth-form";
import { showToast } from "@/components/ui/toast";

export interface ContentRow {
  id: string;
  key: string;
  title: string;
  body: string;
  imageUrl: string;
  status: string;
  page?: string;
}

/**
 * Editor blok konten homepage: announcement, brand story, visi, misi, values,
 * perjalanan, material, style inspiration, FAQ, terms, privacy, dan lainnya.
 * Semua konten dikelola tanpa mengubah source code (Bab 6 AB).
 */
export function ContentManager({ blocks }: { blocks: ContentRow[] }) {
  const router = useRouter();
  const [edit, setEdit] = useState<ContentRow | null>(null);
  const [form, setForm] = useState({ title: "", body: "", imageUrl: "", status: "PUBLISHED" });
  const [busy, setBusy] = useState(false);

  function openEdit(row: ContentRow) {
    setEdit(row);
    setForm({ title: row.title, body: row.body, imageUrl: row.imageUrl, status: row.status });
  }

  async function save() {
    if (!edit) return;
    setBusy(true);
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: edit.key, ...form, publishAt: null }),
    });
    const data = (await res.json()) as { ok: boolean; message?: string };
    setBusy(false);
    if (!data.ok) {
      showToast(data.message ?? "Gagal menyimpan konten.", "error");
      return;
    }
    setEdit(null);
    showToast("Konten tersimpan dan tersinkron ke halaman publik.");
    router.refresh();
  }

  return (
    <Card title="Blok Konten Halaman Publik">
      <p className="mb-3 text-xs text-cocoa-500">
        Setiap kartu menampilkan lokasi konten pada website pelanggan. Perubahan
        yang di-Publish otomatis tersinkron dengan halaman publik.
      </p>
      <div className="grid gap-2 md:grid-cols-2">
        {blocks.map((row) => (
          <button
            key={row.id}
            type="button"
            onClick={() => openEdit(row)}
            className="flex items-start justify-between gap-3 rounded-[8px] border border-plum-100 p-3 text-left transition-colors hover:border-plum-300 hover:bg-plum-50"
          >
            <span className="min-w-0">
              {row.page ? (
                <span className="block text-[10px] font-medium tracking-wide text-mauve uppercase">{row.page}</span>
              ) : null}
              <span className="font-mono text-xs text-plum-700">{row.key}</span>
              <span className="mt-0.5 block truncate text-sm font-medium text-cocoa-800">{row.title}</span>
              <span className="mt-0.5 block max-w-md truncate text-xs text-cocoa-500">{row.body}</span>
            </span>
            <span className="mt-0.5 flex shrink-0 items-center gap-1 text-xs text-cocoa-500">
              {row.status === "PUBLISHED" ? <Eye aria-hidden="true" size={14} /> : <EyeOff aria-hidden="true" size={14} />}
              {row.imageUrl ? "Gambar" : ""}
            </span>
          </button>
        ))}
      </div>

      <Dialog
        open={edit !== null}
        onClose={() => setEdit(null)}
        title={edit ? `Edit: ${edit.key}` : "Edit Konten"}
        size="lg"
        footer={
          <>
            <button type="button" onClick={() => setEdit(null)} className="btn btn-ghost">Batal</button>
            <button type="button" onClick={save} disabled={busy} className="btn btn-primary">{busy ? "Menyimpan..." : "Simpan"}</button>
          </>
        }
      >
        <div className="space-y-4">
          {edit?.page ? (
            <p className="rounded-[8px] border border-plum-200 bg-plum-50 px-3 py-2 text-xs text-cocoa-600">
              Tampil di: <strong>{edit.page}</strong>
            </p>
          ) : null}
          <Field id="ct" label="Judul (wajib)" value={form.title} onChange={(v) => setForm({ ...form, title: v })} required />
          <div>
            <label htmlFor="cb" className="label">
              Isi konten <span className="text-[#a83b3b]">(wajib)</span>
            </label>
            <textarea id="cb" rows={8} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} className="field" />
            <p className="mt-1 text-xs text-cocoa-500">
              Untuk konten berulang, pisahkan item dengan &quot;||&quot; dan field dengan &quot;|&quot;.
            </p>
          </div>
          <Field id="ci" label="URL gambar (opsional)" value={form.imageUrl} onChange={(v) => setForm({ ...form, imageUrl: v })} hint="Rekomendasi 1200x800 px, format WebP/JPG." />
          <div>
            <label htmlFor="cs" className="label">Status</label>
            <select id="cs" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="field">
              <option value="PUBLISHED">Published (tampil ke publik)</option>
              <option value="DRAFT">Draft (disembunyikan)</option>
            </select>
          </div>
        </div>
      </Dialog>
    </Card>
  );
}
