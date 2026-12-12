"use client";

import { useState } from "react";
import { QrCode, Building2, CreditCard, Wallet, ExternalLink } from "lucide-react";
import { showToast } from "@/components/ui/toast";
import { paymentChannels } from "@/lib/test-data";

const icons = {
  qris: QrCode,
  va: Building2,
  transfer: CreditCard,
  ewallet: Wallet,
} as const;

export function PaymentChannels({ orderNumber }: { orderNumber: string }) {
  const [loading, setLoading] = useState(false);

  async function pay() {
    setLoading(true);
    const res = await fetch("/api/payment/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderNumber }),
    });
    const data = (await res.json()) as {
      ok: boolean;
      mode?: "snap" | "manual";
      redirectUrl?: string;
      message?: string;
    };
    setLoading(false);
    if (!data.ok) {
      showToast(data.message ?? "Gagal membuka pembayaran.", "error");
      return;
    }
    if (data.mode === "snap" && data.redirectUrl) {
      window.open(data.redirectUrl, "_blank", "noopener,noreferrer");
      return;
    }
    showToast("Kunci Midtrans belum dipasang. Instruksi pembayaran manual ditampilkan.", "info");
  }

  return (
    <div className="card p-6">
      <h2 className="text-xl">Metode Pembayaran</h2>
      <p className="mt-1 text-sm text-cocoa-600">
        Halaman pembayaran Midtrans Snap dibuka dari tombol di bawah. Metode yang
        tampil mengikuti kanal yang diaktifkan admin di Settings.
      </p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {paymentChannels.map((channel) => {
          const Icon = icons[channel.id as keyof typeof icons] ?? QrCode;
          return (
            <li key={channel.id} className="flex items-start gap-3 rounded-[12px] border border-plum-100 p-4">
              <Icon aria-hidden="true" size={20} className="mt-0.5 text-plum-600" />
              <span>
                <span className="block text-sm font-medium text-cocoa-800">{channel.name}</span>
                <span className="block text-xs text-cocoa-500">{channel.note}</span>
              </span>
            </li>
          );
        })}
      </ul>
      <button type="button" onClick={pay} disabled={loading} className="btn btn-primary mt-5">
        <ExternalLink aria-hidden="true" size={16} />
        {loading ? "Membuka pembayaran..." : "Bayar dengan Midtrans"}
      </button>
      <p className="mt-3 text-xs text-cocoa-500">
        Status berubah menjadi Paid setelah notifikasi webhook Midtrans
        terverifikasi (signature dan nominal cocok).
      </p>
    </div>
  );
}
