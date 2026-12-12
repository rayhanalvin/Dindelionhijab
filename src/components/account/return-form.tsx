"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Dialog } from "@/components/ui/dialog";
import { showToast } from "@/components/ui/toast";

export function ReturnForm({ orders }: { orders: { id: string; orderNumber: string }[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [orderId, setOrderId] = useState(orders[0]?.id ?? "");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (reason.trim().length < 10) {
      showToast("Tulis alasan retur minimal 10 karakter.", "error");
      return;
    }
    setLoading(true);
    const res = await fetch("/api/account/returns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, reason, photos: [] }),
    });
    const data = (await res.json()) as { ok: boolean; message?: string };
    setLoading(false);
    if (!data.ok) {
      showToast(data.message ?? "Gagal mengajukan retur.", "error");
      return;
    }
    setOpen(false);
    setReason("");
    showToast("Pengajuan retur dikirim.");
    router.refresh();
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn btn-primary mt-4">
        Ajukan Retur
      </button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Ajukan Retur"
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} className="btn btn-ghost">Batal</button>
            <button type="button" onClick={submit} disabled={loading} className="btn btn-primary">
              {loading ? "Mengirim..." : "Kirim Pengajuan"}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label htmlFor="order" className="label">Pesanan</label>
            <select id="order" value={orderId} onChange={(e) => setOrderId(e.target.value)} className="field">
              {orders.map((o) => (
                <option key={o.id} value={o.id}>{o.orderNumber}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="alasan" className="label">Alasan retur</label>
            <textarea id="alasan" value={reason} onChange={(e) => setReason(e.target.value)} rows={4} className="field" placeholder="Ceritakan alasan retur" />
          </div>
          <p className="text-xs text-cocoa-500">
            Refund dilakukan penuh per pesanan setelah admin menyetujui pengajuan.
          </p>
        </div>
      </Dialog>
    </>
  );
}
