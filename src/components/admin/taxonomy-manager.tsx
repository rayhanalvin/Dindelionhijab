"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Card } from "@/components/admin/admin-ui";
import { Dialog } from "@/components/ui/dialog";
import { Dropdown } from "@/components/ui/dropdown";
import { Field } from "@/components/auth/auth-form";
import { showToast } from "@/components/ui/toast";

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  productCount: number;
}
interface CollectionRow {
  id: string;
  name: string;
  slug: string;
  description: string;
  heroImage: string;
  launchDate: string;
  status: string;
  productCount: number;
}

const STATUS_OPTIONS = [
  { value: "DRAFT", label: "Draft" },
  { value: "PUBLISHED", label: "Published" },
  { value: "COMING_SOON", label: "Coming Soon" },
  { value: "ARCHIVED", label: "Archived" },
];

/**
 * Kelola Kategori dan Koleksi (Bab 6 bagian H dan V). Kategori mengelompokkan
 * produk pada katalog Explore; koleksi tampil di halaman Collections dengan
 * foto campaign dan tanggal launching.
 */
export function TaxonomyManager({
  categories,
  collections,
}: {
  categories: CategoryRow[];
  collections: CollectionRow[];
}) {
  const router = useRouter();
  const [dialog, setDialog] = useState<null | "category" | "collection">(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [heroImage, setHeroImage] = useState("");
  const [launchDate, setLaunchDate] = useState("");
  const [status, setStatus] = useState("DRAFT");

  function openCreate(kind: "category" | "collection") {
    setDialog(kind);
    setEditId(null);
    setName("");
    setSlug("");
    setDescription("");
    setHeroImage("");
    setLaunchDate("");
    setStatus("DRAFT");
  }

  function openEdit(kind: "category" | "collection", row: CategoryRow | CollectionRow) {
    setDialog(kind);
    setEditId(row.id);
    setName(row.name);
    setSlug(row.slug);
    setDescription("description" in row ? row.description : "");
    setHeroImage("heroImage" in row ? row.heroImage : "");
    setLaunchDate("launchDate" in row ? row.launchDate.slice(0, 10) : "");
    setStatus("status" in row ? row.status : "DRAFT");
  }

  async function save() {
    setBusy(true);
    const payload =
      dialog === "category"
        ? { kind: "category", name, slug }
        : { kind: "collection", name, slug, description, heroImage, launchDate: launchDate || null, status };
    const res = await fetch("/api/admin/taxonomy", {
      method: editId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editId ? { ...payload, id: editId } : payload),
    });
    const data = (await res.json()) as { ok: boolean; message?: string };
    setBusy(false);
    if (!data.ok) {
      showToast(data.message ?? "Gagal menyimpan.", "error");
      return;
    }
    showToast(editId ? "Perubahan disimpan." : "Data ditambahkan.");
    setDialog(null);
    router.refresh();
  }

  async function remove(kind: "category" | "collection", id: string) {
    if (!window.confirm("Hapus data ini? Produk terkait akan dilepas dari kategori/koleksinya.")) return;
    const res = await fetch("/api/admin/taxonomy", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, id }),
    });
    const data = (await res.json()) as { ok: boolean; message?: string };
    if (!data.ok) {
      showToast(data.message ?? "Gagal menghapus.", "error");
      return;
    }
    showToast("Data dihapus.");
    router.refresh();
  }

  return (
    <>
      <Card
        title="Kategori"
        action={
          <button type="button" onClick={() => openCreate("category")} className="btn btn-secondary">
            <Plus aria-hidden="true" size={16} />
            Tambah Kategori
          </button>
        }
        className="mb-6"
      >
        {categories.length === 0 ? (
          <p className="text-sm text-cocoa-500">Belum ada kategori.</p>
        ) : (
          <ul className="divide-y divide-plum-100">
            {categories.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-3 py-2">
                <div>
                  <p className="text-sm font-medium text-cocoa-800">{c.name}</p>
                  <p className="text-xs text-cocoa-500">
                    {c.slug} - {c.productCount} produk
                  </p>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => openEdit("category", c)} aria-label="Edit kategori" className="rounded-[8px] p-2 text-cocoa-600 hover:bg-plum-50">
                    <Pencil aria-hidden="true" size={16} />
                  </button>
                  <button type="button" onClick={() => remove("category", c.id)} aria-label="Hapus kategori" className="rounded-[8px] p-2 text-[#a83b3b] hover:bg-[#a83b3b]/5">
                    <Trash2 aria-hidden="true" size={16} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card
        title="Koleksi"
        action={
          <button type="button" onClick={() => openCreate("collection")} className="btn btn-secondary">
            <Plus aria-hidden="true" size={16} />
            Tambah Koleksi
          </button>
        }
      >
        {collections.length === 0 ? (
          <p className="text-sm text-cocoa-500">Belum ada koleksi.</p>
        ) : (
          <ul className="divide-y divide-plum-100">
            {collections.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-3 py-2">
                <div>
                  <p className="text-sm font-medium text-cocoa-800">{c.name}</p>
                  <p className="text-xs text-cocoa-500">
                    {c.slug} - {c.status} - {c.productCount} produk
                  </p>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => openEdit("collection", c)} aria-label="Edit koleksi" className="rounded-[8px] p-2 text-cocoa-600 hover:bg-plum-50">
                    <Pencil aria-hidden="true" size={16} />
                  </button>
                  <button type="button" onClick={() => remove("collection", c.id)} aria-label="Hapus koleksi" className="rounded-[8px] p-2 text-[#a83b3b] hover:bg-[#a83b3b]/5">
                    <Trash2 aria-hidden="true" size={16} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Dialog
        open={dialog !== null}
        onClose={() => setDialog(null)}
        title={`${editId ? "Edit" : "Tambah"} ${dialog === "category" ? "Kategori" : "Koleksi"}`}
        size="lg"
        footer={
          <>
            <button type="button" onClick={() => setDialog(null)} className="btn btn-ghost">Batal</button>
            <button type="button" onClick={save} disabled={busy} className="btn btn-primary">
              {busy ? "Menyimpan..." : "Simpan"}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <Field id="tx-name" label="Nama (wajib)" value={name} onChange={setName} hint="Nama tampil di katalog dan halaman koleksi." />
          <Field id="tx-slug" label="Slug (wajib)" value={slug} onChange={(v) => setSlug(v.toLowerCase())} hint="Huruf kecil dan tanda hubung, mis. the-romantic-edit." />
          {dialog === "collection" ? (
            <>
              <Field id="tx-desc" label="Deskripsi (opsional)" value={description} onChange={setDescription} />
              <Field id="tx-hero" label="Foto campaign URL (opsional)" value={heroImage} onChange={setHeroImage} hint="Rekomendasi 1200x800 px, format WebP/JPG." />
              <Field id="tx-date" label="Tanggal launching (opsional)" type="date" value={launchDate} onChange={setLaunchDate} />
              <Dropdown label="Status" value={status} onChange={setStatus} options={STATUS_OPTIONS} />
            </>
          ) : null}
        </div>
      </Dialog>
    </>
  );
}
