"use client";

import { useState } from "react";
import { Download, Printer } from "lucide-react";
import { showToast } from "@/components/ui/toast";

/**
 * Aksi invoice: unduh PDF dan cetak. Keduanya membuka berkas dari server
 * sehingga tidak ada data yang dirender ulang di klien (Bab 8).
 */
export function InvoiceActions({ orderNumber }: { orderNumber: string }) {
  const [busy, setBusy] = useState(false);
  const url = `/api/invoice/${encodeURIComponent(orderNumber)}`;

  async function download() {
    setBusy(true);
    try {
      const res = await fetch(url);
      if (!res.ok) {
        showToast("Gagal mengunduh invoice.", "error");
        return;
      }
      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = `invoice-${orderNumber}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objectUrl);
      showToast("Invoice diunduh.");
    } catch {
      showToast("Koneksi terputus saat mengunduh invoice.", "error");
    } finally {
      setBusy(false);
    }
  }

  function printInvoice() {
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={download} disabled={busy} className="btn btn-secondary">
        <Download aria-hidden="true" size={16} />
        {busy ? "Menyiapkan..." : "Unduh PDF"}
      </button>
      <button type="button" onClick={printInvoice} className="btn btn-secondary">
        <Printer aria-hidden="true" size={16} />
        Cetak
      </button>
    </div>
  );
}
