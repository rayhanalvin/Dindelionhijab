"use client";

import { useState } from "react";
import {
  QrCode,
  Building2,
  Wallet,
  ExternalLink,
  Landmark,
  Copy,
} from "lucide-react";
import { showToast } from "@/components/ui/toast";
import { formatRupiah } from "@/lib/format";
import type { PaymentMethodView } from "@/lib/payment-methods";

const icons: Record<string, typeof QrCode> = {
  QRIS: QrCode,
  VIRTUAL_ACCOUNT: Building2,
  E_WALLET: Wallet,
  GATEWAY: ExternalLink,
};

/**
 * Metode pembayaran pelanggan (Bab 6 bagian C dan P). Pelanggan memilih bank
 * Virtual Account, memperoleh nomor VA, nominal, dan batas waktu otomatis.
 * Pembayaran diverifikasi otomatis lewat webhook gateway resmi sehingga tidak
 * ada lagi unggah bukti transfer manual.
 */
export function PaymentChannels({
  orderNumber,
  methods,
  currentStatus,
}: {
  orderNumber: string;
  methods: PaymentMethodView[];
  currentStatus: string;
}) {
  const [loading, setLoading] = useState(false);
  const [selectedId, setSelectedId] = useState(methods[0]?.id ?? "");
  const [va, setVa] = useState<{ bank: string; accountNumber: string; accountName: string; instructions: string; expiredAt?: string; total: number } | null>(null);

  const selected = methods.find((m) => m.id === selectedId);

  async function payGateway() {
    setLoading(true);
    const res = await fetch("/api/payment/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderNumber, paymentMethodId: selectedId }),
    });
    const data = (await res.json()) as {
      ok: boolean;
      mode?: "va";
      bank?: string;
      accountNumber?: string;
      accountName?: string;
      instructions?: string;
      expiredAt?: string;
      total?: number;
      message?: string;
    };
    setLoading(false);
    if (!data.ok) {
      showToast(data.message ?? "Gagal membuka pembayaran.", "error");
      return;
    }
    if (data.mode === "va" && data.accountNumber) {
      setVa({
        bank: data.bank ?? "Virtual Account",
        accountNumber: data.accountNumber,
        accountName: data.accountName ?? data.bank ?? "Bank",
        instructions: data.instructions ?? "Ikuti instruksi pembayaran bank.",
        expiredAt: data.expiredAt,
        total: data.total ?? 0,
      });
      showToast("Nomor Virtual Account berhasil dibuat.", "success");
      return;
    }
    showToast(data.message ?? "Ikuti instruksi pembayaran di bawah.", "info");
  }

  async function copyVa() {
    if (!va) return;
    try {
      await navigator.clipboard.writeText(va.accountNumber);
      showToast("Nomor Virtual Account disalin.", "success");
    } catch {
      showToast("Gagal menyalin. Salin manual dari layar.", "error");
    }
  }

  if (currentStatus === "SETTLEMENT") {
    return (
      <div className="card p-6">
        <h2 className="text-xl">Pembayaran Berhasil</h2>
        <p className="mt-1 text-sm text-cocoa-600">
          Pembayaran terverifikasi otomatis oleh Midtrans. Pesanan menunggu persetujuan pemrosesan admin.
        </p>
      </div>
    );
  }

  if (methods.length === 0) {
    return (
      <div className="card p-6">
        <h2 className="text-xl">Metode Pembayaran</h2>
        <p className="mt-1 text-sm text-cocoa-600">
          Bank Virtual Account belum tersedia. Silakan hubungi Customer Care kami.
        </p>
      </div>
    );
  }

  return (
    <div className="card p-6">
      <h2 className="text-xl">Metode Pembayaran</h2>
      <p className="mt-1 text-sm text-cocoa-600">
        Pilih bank untuk memperoleh Nomor Virtual Account. Pembayaran
        terverifikasi otomatis lewat payment gateway resmi tanpa unggah bukti.
      </p>

      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {methods.map((method) => {
          const Icon = icons[method.type] ?? Building2;
          const active = method.id === selectedId;
          return (
            <li key={method.id}>
              <button
                type="button"
                onClick={() => setSelectedId(method.id)}
                aria-pressed={active}
                className={`flex w-full items-start gap-3 rounded-[12px] border p-4 text-left transition-colors ${
                  active
                    ? "border-plum-600 bg-plum-50"
                    : "border-plum-100 hover:border-plum-200 hover:bg-plum-50"
                }`}
              >
                <Icon aria-hidden="true" size={20} className="mt-0.5 text-plum-600" />
                <span>
                  <span className="block text-sm font-medium text-cocoa-800">{method.provider}</span>
                  <span className="block text-xs text-cocoa-500">Virtual Account</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {va ? (
        <div className="mt-5 rounded-[12px] border border-plum-100 bg-plum-50/60 p-4">
          <p className="text-sm font-medium text-cocoa-800">Virtual Account {va.bank}</p>
          <p className="mt-2 flex flex-wrap items-center gap-2">
            <span className="font-heading text-2xl tracking-wide text-cocoa-800">{va.accountNumber}</span>
            <button type="button" onClick={copyVa} className="btn btn-secondary">
              <Copy aria-hidden="true" size={14} />
              Salin
            </button>
          </p>
          <dl className="mt-3 space-y-2 text-sm text-cocoa-600">
            <div className="flex justify-between">
              <dt className="text-cocoa-500">Nominal</dt>
              <dd>{formatRupiah(va.total)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-cocoa-500">Batas pembayaran</dt>
              <dd>
                {va.expiredAt
                  ? new Date(va.expiredAt).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })
                  : "24 jam sejak dibuat"}
              </dd>
            </div>
          </dl>
          <p className="mt-3 flex items-start gap-2 text-xs text-cocoa-600">
            <Landmark aria-hidden="true" size={14} className="mt-0.5 text-plum-500" />
            {va.instructions}
          </p>
          <p className="mt-3 text-xs text-cocoa-500">
            Status pembayaran diperbarui otomatis oleh gateway. Jangan menutup
            halaman ini sebelum pembayaran selesai.
          </p>
        </div>
      ) : selected ? (
        <div className="mt-5 rounded-[12px] border border-plum-100 bg-plum-50/50 p-4">
          <p className="text-sm font-medium text-cocoa-800">{selected.provider}</p>
          <p className="mt-1 text-xs text-cocoa-600">
            Nomor Virtual Account dan nominal akan muncul setelah kamu menekan tombol di bawah.
          </p>
          <button type="button" onClick={payGateway} disabled={loading} className="btn btn-primary mt-4">
            <ExternalLink aria-hidden="true" size={16} />
            {loading ? "Membuat Virtual Account..." : "Buat Nomor Virtual Account"}
          </button>
        </div>
      ) : null}

      <p className="mt-4 text-xs text-cocoa-500">
        Pembayaran Virtual Account diverifikasi otomatis lewat webhook gateway
        resmi (signature dan nominal cocok).
      </p>
    </div>
  );
}
