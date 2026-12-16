"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Dialog } from "@/components/ui/dialog";
import { Dropdown } from "@/components/ui/dropdown";
import { Field } from "@/components/auth/auth-form";
import { showToast } from "@/components/ui/toast";
import { ORDER_STATUS_LABEL, nextOrderStatuses } from "@/lib/types";
import type { OrderStatus } from "@/lib/types";

export function OrderActions({
  orderNumber,
  status,
}: {
  orderNumber: string;
  status: OrderStatus;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  // Hanya transisi yang sah dari status saat ini yang ditampilkan (Bab 6 Q).
  const transitions = nextOrderStatuses(status);
  const [to, setTo] = useState<string>(transitions[0] ?? "");
  const [resi, setResi] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const canRefund = status === "PAID" || status === "RETURN" || status === "DELIVERED" || status === "COMPLETED";
  // Verifikasi pembayaran otomatis berbeda dari persetujuan pemrosesan admin:
  // pesanan PAID menunggu admin menerima/memproses pesanan (Bab 6 Q).
  const needsApproval = status === "PAID";

  async function quickTransition(target: OrderStatus, message: string) {
    setBusy(true);
    const res = await fetch("/api/admin/orders/status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderNumber,
        to: target,
        note: target === "PROCESSING" ? "Pesanan disetujui admin setelah pembayaran lunas." : undefined,
      }),
    });
    const data = (await res.json()) as { ok: boolean; message?: string };
    setBusy(false);
    if (!data.ok) {
      showToast(data.message ?? "Gagal mengubah status.", "error");
      return;
    }
    showToast(message);
    router.refresh();
  }

  async function submit() {
    setBusy(true);
    const res = await fetch("/api/admin/orders/status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderNumber, to, resi: resi || undefined, note: note || undefined }),
    });
    const data = (await res.json()) as { ok: boolean; message?: string };
    setBusy(false);
    if (!data.ok) {
      showToast(data.message ?? "Gagal mengubah status.", "error");
      return;
    }
    setOpen(false);
    showToast("Status pesanan diperbarui.");
    router.refresh();
  }

  async function refundOrder() {
    setBusy(true);
    const res = await fetch("/api/admin/orders/refund", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderNumber, reason: "Refund per pesanan dari Admin Orders" }),
    });
    const data = (await res.json()) as { ok: boolean; message?: string };
    setBusy(false);
    if (!data.ok) {
      showToast(data.message ?? "Gagal memproses refund.", "error");
      return;
    }
    showToast("Refund diproses. Status menjadi Refunded.");
    router.refresh();
  }

  return (
    <>
      {needsApproval ? (
        <button
          type="button"
          onClick={() => quickTransition("PROCESSING", "Pesanan diterima dan mulai diproses.")}
          disabled={busy}
          className="text-xs font-medium text-plum-700 underline disabled:opacity-50"
        >
          {busy ? "Memproses..." : "Terima / Proses Pesanan"}
        </button>
      ) : null}
      <button type="button" onClick={() => setOpen(true)} className="text-xs text-plum-700 underline">
        Ubah Status
      </button>
      {canRefund ? (
        <button type="button" onClick={refundOrder} disabled={busy} className="text-xs text-error underline disabled:opacity-50">
          Refund
        </button>
      ) : null}
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={`Ubah Status ${orderNumber}`}
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} className="btn btn-ghost">Batal</button>
            <button type="button" onClick={submit} disabled={busy} className="btn btn-primary">
              {busy ? "Menyimpan..." : "Simpan"}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-xs text-cocoa-500">Status saat ini: {ORDER_STATUS_LABEL[status]}</p>
          <Dropdown
            label="Status baru"
            value={to}
            onChange={setTo}
            options={transitions.map((t) => ({ value: t, label: ORDER_STATUS_LABEL[t] }))}
          />
          {to === "SHIPPED" ? (
            <Field
              id="resi"
              label="Nomor resi"
              value={resi}
              onChange={setResi}
              hint="Opsional. Bila kosong, resi diperoleh dari menu Buat Pengiriman."
            />
          ) : null}
          <Field id="note" label="Keterangan (opsional)" value={note} onChange={setNote} hint="Muncul pada timeline pelanggan." />
          {transitions.length === 0 ? (
            <p className="text-xs text-[#8a621f]">
              Pesanan ini sudah berstatus akhir, tidak ada perubahan status yang tersedia.
            </p>
          ) : null}
          <p className="text-xs text-cocoa-500">
            Perpindahan status mengikuti urutan Menunggu Pembayaran sampai Pesanan
            Selesai. Admin tidak dapat melompati status.
          </p>
        </div>
      </Dialog>
    </>
  );
}
