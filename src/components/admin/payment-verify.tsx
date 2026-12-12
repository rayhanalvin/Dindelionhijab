"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, X, ExternalLink } from "lucide-react";
import { showToast } from "@/components/ui/toast";

/**
 * Verifikasi pembayaran manual oleh admin (Bab 6 bagian C dan P).
 * Menyetujui menandai pesanan PAID (Pembayaran Terverifikasi) dan mengalokasikan
 * stok lewat server; menolak menandai pembayaran gagal dan mengabari pelanggan.
 */
export function PaymentVerify({
  orderNumber,
  proofUrl,
  senderName,
}: {
  orderNumber: string;
  proofUrl: string | null;
  senderName: string | null;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<"" | "APPROVE" | "REJECT">("");

  async function decide(decision: "APPROVE" | "REJECT") {
    setBusy(decision);
    const res = await fetch("/api/admin/payments/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderNumber,
        decision,
        note:
          decision === "REJECT"
            ? "Bukti transfer tidak dapat diverifikasi."
            : "Pembayaran transfer diverifikasi admin",
      }),
    });
    const data = (await res.json()) as { ok: boolean; message?: string };
    setBusy("");
    if (!data.ok) {
      showToast(data.message ?? "Gagal memproses verifikasi.", "error");
      return;
    }
    showToast(decision === "APPROVE" ? "Pembayaran terverifikasi." : "Pembayaran ditolak.");
    router.refresh();
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {proofUrl ? (
        <a
          href={proofUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-secondary"
          title={senderName ? `Pengirim: ${senderName}` : undefined}
        >
          <ExternalLink aria-hidden="true" size={16} />
          Lihat Bukti
        </a>
      ) : null}
      <button
        type="button"
        onClick={() => decide("APPROVE")}
        disabled={busy !== ""}
        className="btn btn-primary"
      >
        <Check aria-hidden="true" size={16} />
        {busy === "APPROVE" ? "Memproses..." : "Verifikasi"}
      </button>
      <button
        type="button"
        onClick={() => decide("REJECT")}
        disabled={busy !== ""}
        className="btn btn-ghost text-[#a83b3b]"
      >
        <X aria-hidden="true" size={16} />
        Tolak
      </button>
    </div>
  );
}
