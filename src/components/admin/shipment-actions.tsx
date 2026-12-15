"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Truck, Printer, RefreshCw, PlusCircle } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { showToast } from "@/components/ui/toast";

export interface ShipmentRow {
  courier: string;
  service: string;
  resi: string | null;
  trackingStatus: string | null;
  provider: string;
  pickupType: string;
  labelUrl: string | null;
  bookable: boolean;
}

/**
 * Aksi pengiriman JNE: buat pengiriman, resi manual, sinkron status, dan cetak
 * label (Bab 6 bagian S). Tanpa kredensial agregator resi tidak dibuat fiktif;
 * admin mengisi resi resmi secara manual.
 */
export function ShipmentActions({
  orderNumber,
  shipment,
  fulfillment,
}: {
  orderNumber: string;
  shipment: ShipmentRow | null;
  fulfillment: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const [service, setService] = useState(shipment?.service ?? "REG");
  const [pickupType, setPickupType] = useState<"PICKUP" | "DROP_OFF">(
    (shipment?.pickupType as "PICKUP" | "DROP_OFF") ?? "DROP_OFF",
  );
  const [resi, setResi] = useState("");

  if (fulfillment === "PICKUP") {
    return <span className="text-xs text-cocoa-500">Ambil di Toko</span>;
  }

  async function book() {
    setBusy(true);
    const res = await fetch("/api/admin/orders/shipping", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderNumber, service, pickupType }),
    });
    const data = (await res.json()) as { ok: boolean; resi?: string; needsManualResi?: boolean; message?: string };
    setBusy(false);
    setOpen(false);
    if (!data.ok) {
      if (data.needsManualResi) {
        showToast(data.message ?? "Isi resi manual.", "info");
        setManualOpen(true);
        router.refresh();
        return;
      }
      showToast(data.message ?? "Gagal membuat pengiriman.", "error");
      return;
    }
    showToast(`Pengiriman dibuat. Resi ${data.resi}.`);
    router.refresh();
  }

  async function saveManualResi() {
    if (!resi.trim()) {
      showToast("Nomor resi wajib diisi.", "error");
      return;
    }
    setBusy(true);
    const res = await fetch("/api/admin/orders/shipping", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderNumber, action: "SET_MANUAL_RESI", resi }),
    });
    const data = (await res.json()) as { ok: boolean; message?: string };
    setBusy(false);
    if (!data.ok) {
      showToast(data.message ?? "Gagal menyimpan resi.", "error");
      return;
    }
    setManualOpen(false);
    showToast("Nomor resi dicatat.");
    router.refresh();
  }

  async function syncStatus() {
    setBusy(true);
    const res = await fetch("/api/admin/orders/shipping", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderNumber, action: "SYNC_STATUS" }),
    });
    const data = (await res.json()) as { ok: boolean; status?: string | null; delivered?: boolean; message?: string };
    setBusy(false);
    if (!data.ok) {
      showToast(data.message ?? "Gagal menyinkronkan status.", "error");
      return;
    }
    if (data.delivered) {
      showToast("Paket sudah diterima. Status pesanan menjadi Diterima.");
      router.refresh();
      return;
    }
    showToast(data.status ? `Status pengiriman: ${data.status}` : "Status pengiriman disinkronkan.");
    router.refresh();
  }

  async function setFulfillment(type: "PICKUP" | "DROP_OFF") {
    setBusy(true);
    const res = await fetch("/api/admin/orders/shipping", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderNumber, action: "SET_FULFILLMENT", pickupType: type }),
    });
    const data = (await res.json()) as { ok: boolean; message?: string };
    setBusy(false);
    if (!data.ok) {
      showToast(data.message ?? "Gagal mengubah jenis pengiriman.", "error");
      return;
    }
    setPickupType(type);
    showToast(type === "PICKUP" ? "Pengiriman: pickup." : "Pengiriman: drop-off.");
    router.refresh();
  }

  return (
    <>
      <div className="flex flex-wrap justify-end gap-2">
        {shipment?.resi ? (
          <>
            <a
              href={`https://www.jne.co.id/id/tracking/trace/${encodeURIComponent(shipment.resi)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-plum-700 underline"
            >
              <Truck aria-hidden="true" size={13} />
              {shipment.resi}
            </a>
            <button type="button" onClick={syncStatus} disabled={busy} className="inline-flex items-center gap-1 text-xs text-plum-700 underline disabled:opacity-50">
              <RefreshCw aria-hidden="true" size={13} />
              Sinkron
            </button>
          </>
        ) : (
          <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1 text-xs font-medium text-plum-700 underline">
            <PlusCircle aria-hidden="true" size={13} />
            Buat Pengiriman
          </button>
        )}
        <button type="button" onClick={() => setManualOpen(true)} className="text-xs text-plum-700 underline">
          Resi Manual
        </button>
        <a
          href={`/cetak/${encodeURIComponent(orderNumber)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs text-plum-700 underline"
        >
          <Printer aria-hidden="true" size={13} />
          Cetak Label
        </a>
      </div>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={`Buat Pengiriman ${orderNumber}`}
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} className="btn btn-ghost">Batal</button>
            <button type="button" onClick={book} disabled={busy} className="btn btn-primary">
              {busy ? "Memproses..." : "Buat Pengiriman"}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <label className="label" htmlFor="ship-service">Layanan JNE</label>
          <select id="ship-service" className="field" value={service} onChange={(e) => setService(e.target.value)}>
            <option value="REG">JNE REG (2-3 hari)</option>
            <option value="YES">JNE YES (1 hari)</option>
            <option value="OKE">JNE OKE (3-4 hari)</option>
          </select>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setFulfillment("DROP_OFF")}
              aria-pressed={pickupType === "DROP_OFF"}
              className={pickupType === "DROP_OFF" ? "btn btn-primary" : "btn btn-secondary"}
            >
              Drop-off
            </button>
            <button
              type="button"
              onClick={() => setFulfillment("PICKUP")}
              aria-pressed={pickupType === "PICKUP"}
              className={pickupType === "PICKUP" ? "btn btn-primary" : "btn btn-secondary"}
            >
              Pickup
            </button>
          </div>
          <p className="text-xs text-cocoa-500">
            Nomor resi diperoleh otomatis dari agregator JNE resmi. Bila kredensial
            agregator belum diisi, sistem meminta resi resmi diisi manual.
          </p>
        </div>
      </Dialog>

      <Dialog
        open={manualOpen}
        onClose={() => setManualOpen(false)}
        title={`Resi Manual ${orderNumber}`}
        footer={
          <>
            <button type="button" onClick={() => setManualOpen(false)} className="btn btn-ghost">Batal</button>
            <button type="button" onClick={saveManualResi} disabled={busy} className="btn btn-primary">
              {busy ? "Menyimpan..." : "Simpan Resi"}
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <label className="label" htmlFor="manual-resi">Nomor resi resmi</label>
          <input
            id="manual-resi"
            className="field"
            value={resi}
            onChange={(e) => setResi(e.target.value)}
            placeholder="Masukkan nomor resi dari JNE"
          />
          <p className="text-xs text-cocoa-500">
            Isi nomor resi yang benar dari JNE. Sistem tidak membuat resi fiktif.
          </p>
        </div>
      </Dialog>
    </>
  );
}
