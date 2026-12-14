"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ImagePlus, Loader2, Plus, Trash2 } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/auth/auth-form";
import { showToast } from "@/components/ui/toast";
import { compressImageToDataUrl } from "@/lib/image-upload";
import { cn } from "@/lib/cn";

export interface VariantFormRow {
  id?: string;
  colorName: string;
  colorHex: string;
  sku: string;
  price: string;
  promoPrice: string;
  stokSiap: string;
  minimum: string;
  imageUrl: string;
}

export interface ProductFormValue {
  id?: string;
  code: string;
  name: string;
  slug: string;
  description: string;
  material: string;
  size: string;
  texture: string;
  draping: string;
  finishing: string;
  careInstructions: string;
  packaging: string;
  weightGram: string;
  basePrice: string;
  promoPrice: string;
  isFeatured: boolean;
  status: string;
  seoTitle: string;
  seoDescription: string;
  categoryId: string;
  collectionId: string;
  variants: VariantFormRow[];
}

const EMPTY: ProductFormValue = {
  code: "",
  name: "",
  slug: "",
  description: "",
  material: "Viscose Modal",
  size: "180 x 75 cm",
  texture: "Lembut, jatuh, tidak licin",
  draping: "Mudah dibentuk, tidak licin",
  finishing: "Jahitan rapi di seluruh tepi",
  careInstructions: "Cuci tangan dengan air dingin, jangan diperas, keringkan dengan diangin-anginkan.",
  packaging: "Kotak kertas daur ulang dengan pita",
  weightGram: "250",
  basePrice: "",
  promoPrice: "",
  isFeatured: false,
  status: "DRAFT",
  seoTitle: "",
  seoDescription: "",
  categoryId: "",
  collectionId: "",
  variants: [],
};

function emptyVariant(): VariantFormRow {
  return { colorName: "", colorHex: "#EBCBD7", sku: "", price: "", promoPrice: "", stokSiap: "0", minimum: "5", imageUrl: "" };
}

function toFormValue(product: ProductFormValue): ProductFormValue {
  return {
    ...product,
    weightGram: String(product.weightGram),
    basePrice: String(product.basePrice),
    promoPrice: product.promoPrice === "" || product.promoPrice == null ? "" : String(product.promoPrice),
    variants: product.variants.map((v) => ({
      ...v,
      price: String(v.price),
      promoPrice: v.promoPrice === "" || v.promoPrice == null ? "" : String(v.promoPrice),
      stokSiap: String(v.stokSiap),
      minimum: String(v.minimum),
    })),
  };
}

export function ProductDialog({
  mode,
  product,
  categories,
  collections,
}: {
  mode: "create" | "edit";
  product?: ProductFormValue;
  categories: { id: string; name: string }[];
  collections: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<ProductFormValue>(product ? toFormValue(product) : EMPTY);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function openDialog() {
    setForm(product ? toFormValue(product) : EMPTY);
    setErrors({});
    setOpen(true);
  }

  function set<K extends keyof ProductFormValue>(key: K, value: ProductFormValue[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function setVariant(index: number, patch: Partial<VariantFormRow>) {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.map((v, i) => (i === index ? { ...v, ...patch } : v)),
    }));
  }

  function addVariant() {
    setForm((prev) => ({ ...prev, variants: [...prev.variants, emptyVariant()] }));
  }

  function removeVariant(index: number) {
    setForm((prev) => ({ ...prev, variants: prev.variants.filter((_, i) => i !== index) }));
  }

  function autoSku(index: number) {
    const v = form.variants[index];
    const color = v.colorName.trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6) || "WARNA";
    const size = form.size.trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 5) || "ONE";
    const code = form.code.trim().toUpperCase() || "";
    setVariant(index, { sku: `DH-${code}-${color}-${size}` });
  }

  async function save() {
    const nextErrors: Record<string, string> = {};
    if (form.code.trim().length < 2) nextErrors.code = "Kode produk wajib diisi.";
    if (form.name.trim().length < 3) nextErrors.name = "Nama produk wajib diisi.";
    if (form.slug.trim().length < 3) nextErrors.slug = "Slug wajib diisi.";
    if (form.description.trim().length < 10) nextErrors.description = "Deskripsi minimal 10 karakter.";
    if (!Number(form.weightGram)) nextErrors.weightGram = "Berat wajib diisi.";
    if (!Number(form.basePrice)) nextErrors.basePrice = "Harga jual wajib lebih dari 0.";
    if (form.promoPrice && Number(form.promoPrice) >= Number(form.basePrice)) {
      nextErrors.promoPrice = "Promo harus lebih kecil dari harga normal.";
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      showToast("Periksa kembali isian kamu.", "error");
      return;
    }
    const hasPhoto = form.variants.some((v) => v.imageUrl.trim() !== "");
    if (form.status === "PUBLISHED" && (form.variants.length === 0 || !hasPhoto)) {
      showToast("Produk Published wajib punya minimal satu warna dan satu foto.", "error");
      return;
    }

    const payload = {
      productId: form.id,
      code: form.code.toUpperCase(),
      name: form.name,
      slug: form.slug.toLowerCase(),
      description: form.description,
      material: form.material,
      size: form.size,
      texture: form.texture,
      draping: form.draping,
      finishing: form.finishing,
      careInstructions: form.careInstructions,
      packaging: form.packaging,
      weightGram: Number(form.weightGram),
      basePrice: Number(form.basePrice),
      promoPrice: form.promoPrice === "" ? null : Number(form.promoPrice),
      isFeatured: form.isFeatured,
      status: form.status,
      seoTitle: form.seoTitle,
      seoDescription: form.seoDescription,
      categoryId: form.categoryId || null,
      collectionId: form.collectionId || null,
      variants: form.variants.map((v) => ({
        id: v.id,
        colorName: v.colorName,
        colorHex: v.colorHex,
        sku: v.sku.toUpperCase(),
        price: Number(v.price) || Number(form.basePrice),
        promoPrice: v.promoPrice === "" ? null : Number(v.promoPrice),
        stokSiap: Number(v.stokSiap) || 0,
        minimum: Number(v.minimum) || 0,
        imageUrl: v.imageUrl,
      })),
    };

    setBusy(true);
    const res = await fetch("/api/admin/products", {
      method: mode === "edit" ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as { ok: boolean; message?: string };
    setBusy(false);
    if (!data.ok) {
      showToast(data.message ?? "Gagal menyimpan produk.", "error");
      return;
    }
    setOpen(false);
    showToast(mode === "edit" ? "Produk diperbarui." : "Produk ditambahkan.");
    router.refresh();
  }

  return (
    <>
      {mode === "create" ? (
        <button type="button" onClick={openDialog} className="btn btn-primary">
          <Plus aria-hidden="true" size={16} />
          Tambah Produk
        </button>
      ) : (
        <button type="button" onClick={openDialog} className="rounded-[6px] px-2 py-1 text-xs text-plum-700 hover:bg-plum-50">
          Edit
        </button>
      )}

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={mode === "edit" ? "Edit Produk" : "Tambah Produk"}
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} className="btn btn-ghost">
              Batal
            </button>
            <button type="button" onClick={save} disabled={busy} className="btn btn-primary">
              {busy ? "Menyimpan..." : "Simpan"}
            </button>
          </>
        }
      >
        <div className="max-h-[65vh] space-y-5 overflow-y-auto pr-1">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="pcode" label="Kode produk" value={form.code} onChange={(v) => set("code", v.toUpperCase())} error={errors.code} required hint="Contoh: PSM01." />
            <Field id="pname" label="Nama produk" value={form.name} onChange={(v) => set("name", v)} error={errors.name} required />
            <Field id="pslug" label="Slug" value={form.slug} onChange={(v) => set("slug", v.toLowerCase())} error={errors.slug} required hint="Dipakai di alamat halaman." />
            <Field id="pweight" label="Berat (gram)" type="number" value={form.weightGram} onChange={(v) => set("weightGram", v)} error={errors.weightGram} required />
            <Field id="pbase" label="Harga jual (Rp)" type="number" value={form.basePrice} onChange={(v) => set("basePrice", v)} error={errors.basePrice} required />
            <Field id="ppromo" label="Harga promo (Rp, opsional)" type="number" value={form.promoPrice} onChange={(v) => set("promoPrice", v)} error={errors.promoPrice} hint="Harus lebih kecil dari harga jual." />
          </div>

          <div>
            <label htmlFor="pdesc" className="label">Deskripsi</label>
            <textarea
              id="pdesc"
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              rows={3}
              className="field"
              placeholder="Ceritakan bahan, jatuh kain, kenyamanan, dan cara pakainya."
            />
            {errors.description ? <p role="alert" className="mt-1 text-xs text-[#a83b3b]">{errors.description}</p> : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="pmaterial" label="Material" value={form.material} onChange={(v) => set("material", v)} />
            <Field id="psize" label="Ukuran" value={form.size} onChange={(v) => set("size", v)} />
            <Field id="ptexture" label="Tekstur" value={form.texture} onChange={(v) => set("texture", v)} />
            <Field id="pdraping" label="Draping" value={form.draping} onChange={(v) => set("draping", v)} />
            <Field id="pfinishing" label="Finishing" value={form.finishing} onChange={(v) => set("finishing", v)} />
            <Field id="ppackaging" label="Packaging" value={form.packaging} onChange={(v) => set("packaging", v)} />
          </div>

          <div>
            <label htmlFor="pcare" className="label">Cara perawatan</label>
            <textarea id="pcare" value={form.careInstructions} onChange={(e) => set("careInstructions", e.target.value)} rows={2} className="field" />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pcat" className="label">Kategori</label>
              <select id="pcat" value={form.categoryId} onChange={(e) => set("categoryId", e.target.value)} className="field">
                <option value="">Tanpa kategori</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="pcol" className="label">Koleksi</label>
              <select id="pcol" value={form.collectionId} onChange={(e) => set("collectionId", e.target.value)} className="field">
                <option value="">Tanpa koleksi</option>
                {collections.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="pseot" label="SEO title (opsional)" value={form.seoTitle} onChange={(v) => set("seoTitle", v)} />
            <Field id="pseod" label="SEO description (opsional)" value={form.seoDescription} onChange={(v) => set("seoDescription", v)} />
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="min-w-[160px] flex-1">
              <label htmlFor="pstatus" className="label">Status</label>
              <select id="pstatus" value={form.status} onChange={(e) => set("status", e.target.value)} className="field">
                <option value="DRAFT">Draft</option>
                <option value="COMING_SOON">Coming Soon</option>
                <option value="PUBLISHED">Published</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>
            <label className="mt-5 flex items-center gap-2 text-sm text-cocoa-700">
              <input type="checkbox" checked={form.isFeatured} onChange={(e) => set("isFeatured", e.target.checked)} className="h-4 w-4" />
              Jadikan produk unggulan
            </label>
          </div>

          <div className="border-t border-plum-100 pt-4">
            <div className="mb-3 flex items-center justify-between">
              <h4 className="text-sm font-medium text-cocoa-800">Warna &amp; Stok</h4>
              <button type="button" onClick={addVariant} className="btn btn-ghost text-xs">
                <Plus aria-hidden="true" size={14} />
                Tambah warna
              </button>
            </div>
            {form.variants.length === 0 ? (
              <p className="text-xs text-cocoa-500">Belum ada warna. Produk Published wajib punya minimal satu warna.</p>
            ) : (
              <div className="space-y-4">
                {form.variants.map((v, index) => (
                  <div key={index} className="rounded-[10px] border border-plum-100 p-3">
                    <div className="flex items-start gap-3">
                      <VariantImage
                        url={v.imageUrl}
                        color={v.colorHex}
                        label={v.colorName || "warna baru"}
                        onUploaded={(url) => setVariant(index, { imageUrl: url })}
                        onClear={() => setVariant(index, { imageUrl: "" })}
                      />
                      <div className="min-w-0 flex-1 space-y-3">
                        <div className="grid gap-3 sm:grid-cols-2">
                          <Field id={`vc-${index}`} label="Nama warna" value={v.colorName} onChange={(val) => setVariant(index, { colorName: val })} />
                          <div>
                            <label htmlFor={`vh-${index}`} className="label">Kode warna</label>
                            <div className="flex items-center gap-2">
                              <input
                                id={`vh-${index}`}
                                type="color"
                                value={v.colorHex}
                                onChange={(e) => setVariant(index, { colorHex: e.target.value.toUpperCase() })}
                                className="h-9 w-10 cursor-pointer rounded-[6px] border border-plum-100"
                                aria-label="Pilih kode warna"
                              />
                              <input value={v.colorHex} onChange={(e) => setVariant(index, { colorHex: e.target.value.toUpperCase() })} className="field" />
                            </div>
                          </div>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <Field id={`vs-${index}`} label="SKU" value={v.sku} onChange={(val) => setVariant(index, { sku: val.toUpperCase() })} hint="DH-[KODE]-[WARNA]-[UKURAN]." />
                            <button type="button" onClick={() => autoSku(index)} className="mt-1 text-xs text-plum-700 underline">
                              Buat SKU otomatis
                            </button>
                          </div>
                          <Field id={`vp-${index}`} label="Harga warna (Rp)" type="number" value={v.price} onChange={(val) => setVariant(index, { price: val })} hint="Kosongkan untuk memakai harga jual." />
                        </div>
                        <div className="grid gap-3 sm:grid-cols-3">
                          <Field id={`vpp-${index}`} label="Promo (Rp)" type="number" value={v.promoPrice} onChange={(val) => setVariant(index, { promoPrice: val })} />
                          <Field id={`vst-${index}`} label="Stok siap" type="number" value={v.stokSiap} onChange={(val) => setVariant(index, { stokSiap: val })} />
                          <Field id={`vmin-${index}`} label="Stok minimum" type="number" value={v.minimum} onChange={(val) => setVariant(index, { minimum: val })} />
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeVariant(index)}
                        aria-label="Hapus warna"
                        className="rounded-[6px] p-1.5 text-[#a83b3b] hover:bg-[#a83b3b]/5"
                      >
                        <Trash2 aria-hidden="true" size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </Dialog>
    </>
  );
}

function VariantImage({
  url,
  color,
  label,
  onUploaded,
  onClear,
}: {
  url: string;
  color: string;
  label: string;
  onUploaded: (url: string) => void;
  onClear: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFile(file: File) {
    if (!["image/png", "image/jpeg", "image/jpg", "image/webp"].includes(file.type)) {
      showToast("Format harus PNG, JPG, atau WebP.", "error");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast("Ukuran maksimal 5 MB.", "error");
      return;
    }
    setUploading(true);
    try {
      const { dataUrl } = await compressImageToDataUrl(file, { maxSize: 900, quality: 0.82 });
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dataUrl }),
      });
      const data = (await res.json()) as { ok: boolean; url?: string; message?: string };
      if (!data.ok || !data.url) {
        showToast(data.message ?? "Gagal mengunggah foto.", "error");
        return;
      }
      onUploaded(data.url);
      showToast("Foto diunggah.");
    } catch {
      showToast("Gagal memproses gambar. Coba gambar lain.", "error");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="shrink-0">
      <div
        className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-[10px] border border-plum-100"
        style={{ backgroundColor: url ? undefined : color }}
      >
        {url ? (
          url.startsWith("data:") ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={url} alt={`Foto produk warna ${label}`} className="h-full w-full object-cover" />
          ) : (
            <Image src={url} alt={`Foto produk warna ${label}`} fill sizes="80px" className="object-cover" />
          )
        ) : (
          <ImagePlus aria-hidden="true" size={20} className="text-cocoa-700/60" />
        )}
        {uploading ? (
          <span className="absolute inset-0 flex items-center justify-center bg-cocoa-800/40">
            <Loader2 aria-hidden="true" size={18} className="animate-spin text-cream-100" />
          </span>
        ) : null}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFile(file);
          e.target.value = "";
        }}
      />
      <div className="mt-1 flex flex-col gap-0.5">
        <button type="button" onClick={() => inputRef.current?.click()} className={cn("text-xs text-plum-700 underline", uploading && "opacity-60")} disabled={uploading}>
          {url ? "Ganti" : "Unggah foto"}
        </button>
        {url ? (
          <button type="button" onClick={onClear} className="text-xs text-cocoa-500 underline">
            Hapus
          </button>
        ) : null}
      </div>
    </div>
  );
}
