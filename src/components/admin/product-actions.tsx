"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { Dropdown } from "@/components/ui/dropdown";
import { showToast } from "@/components/ui/toast";
import { ProductDialog, type ProductFormValue } from "@/components/admin/product-form";
import { PRODUCT_STATUS_LABEL } from "@/lib/types";

export function ProductActions({
  product,
  categories,
  collections,
}: {
  product: ProductFormValue & { id: string; status: keyof typeof PRODUCT_STATUS_LABEL };
  categories: { id: string; name: string }[];
  collections: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [value, setValue] = useState<string>(product.status);
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function change(next: string) {
    setValue(next);
    setBusy(true);
    const res = await fetch("/api/admin/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: product.id, status: next, statusOnly: true }),
    });
    const data = (await res.json()) as { ok: boolean; message?: string };
    setBusy(false);
    if (!data.ok) {
      showToast(data.message ?? "Gagal mengubah status.", "error");
      setValue(product.status);
      return;
    }
    showToast("Status produk diperbarui.");
    router.refresh();
  }

  async function remove() {
    if (!confirm(`Hapus produk ${product.name}? Bila sudah pernah dipesan, produk hanya diarsipkan.`)) return;
    setDeleting(true);
    const res = await fetch("/api/admin/products", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: product.id }),
    });
    const data = (await res.json()) as { ok: boolean; message?: string; archived?: boolean };
    setDeleting(false);
    if (!data.ok) {
      showToast(data.message ?? "Gagal menghapus produk.", "error");
      return;
    }
    showToast(data.archived ? "Produk diarsipkan karena punya riwayat pesanan." : "Produk dihapus.");
    router.refresh();
  }

  return (
    <div className="flex items-center justify-end gap-2">
      <div className="w-36">
        <Dropdown
          label="Status"
          value={value}
          onChange={change}
          options={(Object.keys(PRODUCT_STATUS_LABEL) as (keyof typeof PRODUCT_STATUS_LABEL)[]).map((s) => ({
            value: s,
            label: PRODUCT_STATUS_LABEL[s],
          }))}
        />
      </div>
      <ProductDialog mode="edit" product={product} categories={categories} collections={collections} />
      <button
        type="button"
        onClick={remove}
        disabled={deleting}
        aria-label={`Hapus produk ${product.name}`}
        className="rounded-[6px] p-1.5 text-[#a83b3b] hover:bg-[#a83b3b]/5 disabled:opacity-60"
      >
        <Trash2 aria-hidden="true" size={16} />
      </button>
      {busy ? <span className="text-xs text-cocoa-500">…</span> : null}
    </div>
  );
}
