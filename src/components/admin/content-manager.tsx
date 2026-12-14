"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Upload, Trash2, ImageIcon, Plus, Pencil } from "lucide-react";
import { Card } from "@/components/admin/admin-ui";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/auth/auth-form";
import { showToast } from "@/components/ui/toast";
import { compressImageToDataUrl } from "@/lib/image-upload";

export interface ContentRow {
  id: string;
  key: string;
  title: string;
  body: string;
  imageUrl: string;
  layout?: string;
  status: string;
  page?: string;
}

const TARGET_OPTIONS = [
  { value: "/", label: "Publik - Home" },
  { value: "/tentang-kami", label: "Publik - Tentang Kami" },
  { value: "/explore", label: "Publik - Product Details" },
  { value: "/explore/style-guide", label: "Publik - Style Guide" },
  { value: "/explore/collections", label: "Publik - Collections" },
  { value: "/customer-care", label: "Publik - Customer Care" },
  { value: "/bag", label: "Pelanggan - Shopping Bag" },
  { value: "/track-order", label: "Pelanggan - Track Order" },
  { value: "/akun", label: "Pelanggan - Ringkasan" },
  { value: "/akun/profil", label: "Pelanggan - My Profile" },
  { value: "/akun/chat", label: "Pelanggan - Chat Admin" },
  { value: "/akun/pesanan", label: "Pelanggan - My Orders" },
  { value: "/akun/pembayaran", label: "Pelanggan - Pembayaran" },
  { value: "/akun/wishlist", label: "Pelanggan - Wishlist" },
  { value: "/akun/alamat", label: "Pelanggan - My Addresses" },
  { value: "/akun/ulasan", label: "Pelanggan - My Reviews" },
  { value: "/akun/voucher", label: "Pelanggan - My Vouchers" },
  { value: "/akun/return-refund", label: "Pelanggan - Return & Refund" },
];

const LAYOUT_OPTIONS = [
  { value: "auto", label: "Otomatis (gantian)" },
  { value: "image-left", label: "Gambar kiri, deskripsi kanan" },
  { value: "image-right", label: "Gambar kanan, deskripsi kiri" },
];

/**
 * Editor blok konten halaman publik (Bab 6 AB, Bab 9). Setiap blok menampilkan
 * lokasi tampilnya pada website, mendukung unggah foto, pilihan layout, preview,
 * status publikasi, serta tombol edit dan hapus.
 */
export function ContentManager({ blocks }: { blocks: ContentRow[] }) {
  const router = useRouter();
  const [edit, setEdit] = useState<ContentRow | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ key: "", title: "", body: "", imageUrl: "", layout: "auto", status: "PUBLISHED", pageTarget: "/" });
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function openCreate() {
    setCreating(true);
    setEdit(null);
    setForm({ key: "", title: "", body: "", imageUrl: "", layout: "auto", status: "PUBLISHED", pageTarget: "/" });
  }

  function openEdit(row: ContentRow) {
    setCreating(false);
    setEdit(row);
    setForm({
      key: row.key,
      pageTarget: row.key.match(/^custom:(\/[^:]*):/)?.[1] ?? "/",
      title: row.title,
      body: row.body,
      imageUrl: row.imageUrl,
      layout: row.layout ?? "auto",
      status: row.status,
    });
  }

  async function uploadImage(file: File) {
    setUploading(true);
    try {
      const { dataUrl } = await compressImageToDataUrl(file, { maxSize: 1280, quality: 0.82 });
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dataUrl }),
      });
      const data = (await res.json()) as { ok: boolean; url?: string; message?: string };
      if (!data.ok || !data.url) {
        showToast(data.message ?? "Gagal mengunggah gambar.", "error");
        return;
      }
      setForm((f) => ({ ...f, imageUrl: data.url as string }));
      showToast("Gambar terunggah.");
    } catch {
      showToast("Gagal memproses gambar. Coba gambar lain.", "error");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function save() {
    if (!creating && !edit) return;
    const slug = form.key.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const routePrefix = form.pageTarget === "/" ? "/" : form.pageTarget;
    const key = creating ? `custom:${routePrefix}:${slug}` : edit?.key;
    if (!key || !slug) {
      showToast("Nama blok wajib diisi.", "error");
      return;
    }
    if (!form.title.trim() || !form.body.trim()) {
      showToast("Judul dan isi konten wajib diisi.", "error");
      return;
    }
    setBusy(true);
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, title: form.title, body: form.body, imageUrl: form.imageUrl, layout: form.layout, status: form.status, publishAt: null }),
    });
    const data = (await res.json()) as { ok: boolean; message?: string };
    setBusy(false);
    if (!data.ok) {
      showToast(data.message ?? "Gagal menyimpan konten.", "error");
      return;
    }
    setEdit(null);
    setCreating(false);
    showToast("Konten tersimpan dan tersinkron ke halaman publik.");
    router.refresh();
  }

  async function remove(row: ContentRow) {
    if (!window.confirm(`Hapus blok konten "${row.key}"? Tindakan ini permanen.`)) return;
    const res = await fetch("/api/admin/content", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: row.key }),
    });
    const data = (await res.json()) as { ok: boolean; message?: string };
    if (!data.ok) {
      showToast(data.message ?? "Gagal menghapus konten.", "error");
      return;
    }
    showToast("Konten dihapus.");
    router.refresh();
  }

  // Kelompokkan blok berdasarkan halaman publik.
  const groups = blocks.reduce<Record<string, ContentRow[]>>((acc, row) => {
    const g = row.page ?? "Lainnya";
    (acc[g] ??= []).push(row);
    return acc;
  }, {});

  return (
    <Card title="Blok Konten Halaman Publik">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-cocoa-500">Tambah blok baru atau kelola blok yang sudah ada.</p>
        <button type="button" onClick={openCreate} className="btn btn-primary inline-flex items-center gap-2">
          <Plus aria-hidden="true" size={16} /> Tambah Blok
        </button>
      </div>
      <p className="mb-4 text-xs text-cocoa-500">
        Konten dikelompokkan per halaman publik. Klik kartu untuk mengedit,
        mengunggah foto, memilih layout, atau menghapus. Perubahan Published
        langsung tampil tanpa deployment ulang.
      </p>
      <div className="space-y-6">
        {Object.entries(groups).map(([page, rows]) => (
          <div key={page}>
            <h3 className="mb-2 text-sm font-medium tracking-wide text-plum-700">{page}</h3>
            <div className="grid gap-2 md:grid-cols-2">
              {rows.map((row) => (
                <div
                  key={row.id}
                  className="flex items-start justify-between gap-3 rounded-[8px] border border-plum-100 p-3 transition-colors hover:border-plum-300 hover:bg-plum-50"
                >
                  <button type="button" onClick={() => openEdit(row)} className="min-w-0 flex-1 text-left">
                    <span className="font-mono text-xs text-plum-700">{row.key}</span>
                    <span className="mt-0.5 block truncate text-sm font-medium text-cocoa-800">{row.title}</span>
                    <span className="mt-0.5 block max-w-md truncate text-xs text-cocoa-500">{row.body}</span>
                  </button>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span className="flex items-center gap-1 text-xs text-cocoa-500">
                      {row.status === "PUBLISHED" ? <Eye aria-hidden="true" size={14} /> : <EyeOff aria-hidden="true" size={14} />}
                      {row.imageUrl ? <ImageIcon aria-hidden="true" size={14} /> : null}
                    </span>
                    <div className="flex gap-1">
                      <button type="button" onClick={() => openEdit(row)} aria-label="Edit konten" className="rounded-[6px] p-1.5 text-cocoa-600 hover:bg-plum-50">
                        <Pencil aria-hidden="true" size={14} />
                      </button>
                      <button type="button" onClick={() => remove(row)} aria-label="Hapus konten" className="rounded-[6px] p-1.5 text-[#a83b3b] hover:bg-[#a83b3b]/5">
                        <Trash2 aria-hidden="true" size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <Dialog
        open={creating || edit !== null}
        onClose={() => {
          setEdit(null);
          setCreating(false);
        }}
        title={creating ? "Tambah Blok Konten" : edit ? `Edit Konten: ${edit.key}` : "Edit Konten"}
        size="lg"
        footer={
          <>
            <button type="button" onClick={() => { setEdit(null); setCreating(false); }} className="btn btn-ghost">Batal</button>
            <button type="button" onClick={save} disabled={busy} className="btn btn-primary">{busy ? "Menyimpan..." : "Simpan"}</button>
          </>
        }
      >
        <div className="space-y-4">
          {creating ? (
            <>
              <div>
                <label htmlFor="ct-page" className="label">Halaman tujuan</label>
                <select id="ct-page" value={form.pageTarget} onChange={(e) => setForm({ ...form, pageTarget: e.target.value })} className="field">
                  {TARGET_OPTIONS.map((target) => (
                    <option key={target.value} value={target.value}>{target.label}</option>
                  ))}
                </select>
              </div>
              <Field id="ct-key" label="Nama blok (wajib)" value={form.key} onChange={(v) => setForm({ ...form, key: v })} required hint="Contoh: promo-ramadhan" />
            </>
          ) : null}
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
            <textarea id="cb" rows={7} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} className="field" />
            <p className="mt-1 text-xs text-cocoa-500">
              Untuk konten berulang, pisahkan item dengan &quot;||&quot; dan field dengan &quot;|&quot;.
            </p>
          </div>

          <div>
            <label className="label">Gambar (opsional)</label>
            <div className="flex flex-wrap items-center gap-3">
              <input
                ref={fileRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void uploadImage(f);
                }}
              />
              <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading} className="btn btn-secondary inline-flex items-center gap-2">
                <Upload aria-hidden="true" size={16} />
                {uploading ? "Mengunggah..." : "Unggah gambar"}
              </button>
              <input
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                placeholder="atau tempel URL gambar"
                className="field max-w-xs"
              />
            </div>
            <p className="mt-1 text-xs text-cocoa-500">
              Rekomendasi 1200x800 px (landscape) atau 900x1200 px (portrait), format WebP/JPG, maksimal 5 MB.
            </p>
            {form.imageUrl ? (
              <div className="mt-2 overflow-hidden rounded-[8px] border border-plum-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={form.imageUrl} alt="Preview konten" className="max-h-48 w-full object-cover" />
              </div>
            ) : null}
          </div>

          <div>
            <label htmlFor="cl" className="label">Layout bagian</label>
            <select id="cl" value={form.layout} onChange={(e) => setForm({ ...form, layout: e.target.value })} className="field">
              {LAYOUT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
            <p className="mt-1 text-xs text-cocoa-500">
              Mengatur posisi gambar terhadap deskripsi untuk bagian berpasangan.
            </p>
          </div>

          <div>
            <label htmlFor="cs" className="label">Status publikasi</label>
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
