"use client";

import { useRef, useState } from "react";
import {
  QrCode,
  Building2,
  CreditCard,
  Wallet,
  ExternalLink,
  Upload,
  Landmark,
} from "lucide-react";
import { showToast } from "@/components/ui/toast";
import type { PaymentMethodView } from "@/lib/payment-methods";

const icons: Record<string, typeof QrCode> = {
  QRIS: QrCode,
  VIRTUAL_ACCOUNT: Building2,
  TRANSFER_MANUAL: CreditCard,
  E_WALLET: Wallet,
  GATEWAY: ExternalLink,
};

/**
 * Metode pembayaran pelanggan (Bab 6 bagian C dan P). Metode berasal dari
 * pengaturan admin. Untuk transfer manual, pelanggan memilih rekening tujuan,
 * mengunggah bukti transfer, lalu status pembayaran menjadi Menunggu Verifikasi
 * sampai admin memverifikasi.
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
  const [senderName, setSenderName] = useState("");
  const [proofUrl, setProofUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const selected = methods.find((m) => m.id === selectedId);
  const isManual = selected?.type === "TRANSFER_MANUAL";

  async function payGateway() {
    setLoading(true);
    const res = await fetch("/api/payment/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderNumber, paymentMethodId: selectedId }),
    });
    const data = (await res.json()) as {
      ok: boolean;
      mode?: "snap" | "manual" | "proof";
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
    showToast(data.message ?? "Ikuti instruksi pembayaran di bawah.", "info");
  }

  async function uploadProof(file: File) {
    const allowed = ["image/png", "image/jpeg", "image/webp", "image/jpg"];
    if (!allowed.includes(file.type)) {
      showToast("Format bukti harus PNG, JPG, atau WebP.", "error");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast("Ukuran bukti maksimal 5 MB.", "error");
      return;
    }
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/payment/proof", { method: "POST", body: form });
      const data = (await res.json().catch(() => ({ ok: false, message: "Respons server tidak terbaca." }))) as { ok: boolean; url?: string; message?: string };
      if (!res.ok || !data.ok || !data.url) {
        showToast(data.message ?? "Gagal mengunggah bukti.", "error");
        return;
      }
      setProofUrl(data.url);
      showToast("Bukti terunggah. Tekan Kirim Bukti Pembayaran.", "success");
    } catch {
      showToast("Koneksi terputus saat mengunggah bukti.", "error");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function submitProof() {
    if (!senderName.trim()) {
      showToast("Isi nama pengirim.", "error");
      return;
    }
    if (!proofUrl) {
      showToast("Unggah bukti transfer dulu.", "error");
      return;
    }
    setLoading(true);
    try {
    const res = await fetch("/api/payment/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderNumber, paymentMethodId: selectedId, senderName, proofUrl }),
    });
    const data = (await res.json().catch(() => ({ ok: false, message: "Respons server tidak terbaca." }))) as { ok: boolean; message?: string };
    if (!data.ok) {
      showToast(data.message ?? "Gagal mengirim bukti.", "error");
      return;
    }
    showToast("Bukti terkirim. Menunggu verifikasi admin.", "success");
    window.location.reload();
    } catch {
      showToast("Bukti belum berhasil dikirim. Coba lagi.", "error");
    } finally {
      setLoading(false);
    }
  }

  if (currentStatus === "AWAITING_VERIFICATION") {
    return (
      <div className="card p-6">
        <h2 className="text-xl">Menunggu Verifikasi</h2>
        <p className="mt-1 text-sm text-cocoa-600">
          Bukti transfermu sudah kami terima dan sedang diverifikasi admin. Kamu
          akan menerima notifikasi setelah pembayaran terverifikasi.
        </p>
      </div>
    );
  }

  if (methods.length === 0) {
    return (
      <div className="card p-6">
        <h2 className="text-xl">Metode Pembayaran</h2>
        <p className="mt-1 text-sm text-cocoa-600">
          Metode pembayaran belum tersedia. Silakan hubungi Customer Care kami.
        </p>
      </div>
    );
  }

  return (
    <div className="card p-6">
      <h2 className="text-xl">Metode Pembayaran</h2>
      <p className="mt-1 text-sm text-cocoa-600">
        Pilih metode pembayaran yang aktif. Metode mengikuti pengaturan admin di
        Settings.
      </p>

      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {methods.map((method) => {
          const Icon = icons[method.type] ?? CreditCard;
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
                  <span className="block text-xs text-cocoa-500">
                    {method.accountNumber
                      ? `${method.accountNumber} a.n. ${method.accountName}`
                      : "Ikuti instruksi"}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {selected ? (
        <div className="mt-5 rounded-[12px] border border-plum-100 bg-plum-50/50 p-4">
          <p className="text-sm font-medium text-cocoa-800">{selected.provider}</p>
          {selected.accountNumber ? (
            <p className="mt-1 flex items-center gap-2 text-sm text-cocoa-600">
              <Landmark aria-hidden="true" size={14} className="text-plum-500" />
              {selected.accountNumber} a.n. {selected.accountName}
            </p>
          ) : null}
          {selected.instructions ? (
            <p className="mt-2 whitespace-pre-line text-xs text-cocoa-600">{selected.instructions}</p>
          ) : null}

          {isManual ? (
            <div className="mt-4 space-y-3">
              <label className="label" htmlFor="senderName">
                Nama pengirim
              </label>
              <input
                id="senderName"
                className="field"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Nama pada rekening pengirim"
              />
              <input
                ref={fileRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void uploadProof(file);
                }}
              />
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  className="btn btn-secondary"
                >
                  <Upload aria-hidden="true" size={16} />
                  {uploading ? "Mengunggah..." : "Unggah Bukti Transfer"}
                </button>
                {proofUrl ? (
                  <a href={proofUrl} target="_blank" rel="noopener noreferrer" className="link-underline text-sm">
                    Lihat bukti terunggah
                  </a>
                ) : null}
              </div>
              <button
                type="button"
                onClick={submitProof}
                disabled={loading || uploading}
                className="btn btn-primary"
              >
                {loading ? "Mengirim..." : "Kirim Bukti Pembayaran"}
              </button>
            </div>
          ) : (
            <button type="button" onClick={payGateway} disabled={loading} className="btn btn-primary mt-4">
              <ExternalLink aria-hidden="true" size={16} />
              {loading ? "Membuka pembayaran..." : "Lanjutkan Pembayaran"}
            </button>
          )}
        </div>
      ) : null}

      <p className="mt-4 text-xs text-cocoa-500">
        Transfer manual diverifikasi admin. Pembayaran gateway diverifikasi
        otomatis lewat webhook provider (signature dan nominal cocok).
      </p>
    </div>
  );
}
