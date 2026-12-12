"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, AlertTriangle, Trash2 } from "lucide-react";
import { Card } from "@/components/admin/admin-ui";
import { showToast } from "@/components/ui/toast";

interface Counts {
  products: number;
  variants: number;
  orders: number;
  payments: number;
  customers: number;
  expenses: number;
  capitals: number;
  reviews: number;
  notifications: number;
}

/**
 * Pengosongan seluruh data operasional (Bab 10). Langkah: unduh cadangan dulu,
 * lalu tulis konfirmasi untuk menghapus permanen. Akun admin, konfigurasi,
 * metode pembayaran, dan struktur database dipertahankan.
 */
export function DataReset({ counts }: { counts: Counts }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState("");

  async function backup() {
    setBusy(true);
    const res = await fetch("/api/admin/data", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "backup" }),
    });
    const data = (await res.json()) as { ok: boolean; backup?: unknown; message?: string };
    setBusy(false);
    if (!data.ok || !data.backup) {
      showToast(data.message ?? "Gagal membuat cadangan.", "error");
      return;
    }
    const blob = new Blob([JSON.stringify(data.backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `backup-dindelion-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Cadangan diunduh.");
  }

  async function wipe() {
    if (confirm !== "KOSONGKAN") {
      showToast('Tulis "KOSONGKAN" untuk konfirmasi.', "error");
      return;
    }
    setBusy(true);
    const res = await fetch("/api/admin/data", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ confirm }),
    });
    const data = (await res.json()) as { ok: boolean; message?: string };
    setBusy(false);
    if (!data.ok) {
      showToast(data.message ?? "Gagal mengosongkan data.", "error");
      return;
    }
    setConfirm("");
    showToast("Data operasional dikosongkan.");
    router.refresh();
  }

  const rows: [string, number][] = [
    ["Produk", counts.products],
    ["Varian", counts.variants],
    ["Pesanan", counts.orders],
    ["Pembayaran", counts.payments],
    ["Pelanggan", counts.customers],
    ["Pengeluaran", counts.expenses],
    ["Modal usaha", counts.capitals],
    ["Ulasan", counts.reviews],
    ["Notifikasi", counts.notifications],
  ];

  return (
    <Card title="Backup & Kosongkan Data" className="border-[#a83b3b]/30 lg:col-span-2">
      <div className="grid gap-4 md:grid-cols-3">
        <div className="md:col-span-1">
          <p className="text-sm text-cocoa-600">
            Unduh cadangan JSON seluruh data operasional sebelum mengosongkan.
            Akun admin, pengaturan, metode pembayaran, dan struktur database tidak
            dihapus. Setelah dikosongkan, halaman menampilkan empty state (angka nol).
          </p>
          <button type="button" onClick={backup} disabled={busy} className="btn btn-secondary mt-4">
            <Download aria-hidden="true" size={16} />
            Unduh Cadangan
          </button>
        </div>
        <div className="md:col-span-2">
          <div className="mb-3 grid grid-cols-3 gap-2 text-sm">
            {rows.map(([label, value]) => (
              <div key={label} className="rounded-[8px] border border-plum-100 px-3 py-2">
                <p className="text-xs text-cocoa-500">{label}</p>
                <p className="font-medium text-cocoa-800">{value}</p>
              </div>
            ))}
          </div>
          <div className="rounded-[12px] border border-[#a83b3b]/30 bg-[#a83b3b]/5 p-4">
            <p className="flex items-center gap-2 text-sm font-medium text-[#8a3131]">
              <AlertTriangle aria-hidden="true" size={16} />
              Zona berbahaya: pengosongan permanen
            </p>
            <p className="mt-1 text-xs text-[#8a3131]">
              Tindakan ini menghapus permanen produk, stok, pesanan, keranjang,
              pembayaran, pelanggan, keuangan, ulasan, notifikasi, dan konten dummy.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <input
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder='Tulis "KOSONGKAN"'
                className="field max-w-xs"
                aria-label="Konfirmasi pengosongan data"
              />
              <button
                type="button"
                onClick={wipe}
                disabled={busy || confirm !== "KOSONGKAN"}
                className="btn btn-primary bg-[#a83b3b] hover:bg-[#8a3131] disabled:opacity-50"
              >
                <Trash2 aria-hidden="true" size={16} />
                Kosongkan Data
              </button>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
