"use client";

import { useState } from "react";
import { Plus, Trash2, Save, Upload } from "lucide-react";
import { Card } from "@/components/admin/admin-ui";
import { Field } from "@/components/auth/auth-form";
import { Dropdown } from "@/components/ui/dropdown";
import { showToast } from "@/components/ui/toast";

export interface PaymentMethodRow {
  id: string;
  type: string;
  provider: string;
  logoUrl: string;
  accountNumber: string;
  accountName: string;
  instructions: string;
  isActive: boolean;
  sortOrder: number;
}

const TYPE_OPTIONS = [
  { value: "VIRTUAL_ACCOUNT", label: "Virtual Account (otomatis)" },
  { value: "TRANSFER_MANUAL", label: "Transfer Manual" },
  { value: "QRIS", label: "QRIS" },
  { value: "E_WALLET", label: "E-Wallet" },
  { value: "GATEWAY", label: "Payment Gateway" },
];

/** Bank Virtual Account yang didukung Midtrans dan kode ini. */
const VA_BANKS = ["BCA", "BNI", "BRI", "Mandiri", "Permata"];

/**
 * Kelola metode pembayaran dan rekening tujuan (Bab 6 bagian C). Admin dapat
 * menambah, mengubah, menghapus, serta mengaktifkan atau menonaktifkan metode.
 * Metode aktif otomatis tampil di Checkout dan halaman Pembayaran pelanggan;
 * transaksi lama menyimpan snapshot nomor rekening sehingga tidak berubah.
 */
export function PaymentMethodsManager({ methods }: { methods: PaymentMethodRow[] }) {
  const [rows, setRows] = useState<PaymentMethodRow[]>(methods);
  const [busy, setBusy] = useState(false);

  function update(id: string, patch: Partial<PaymentMethodRow>) {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }

  async function addRow() {
    setBusy(true);
    const res = await fetch("/api/admin/payment-methods", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "VIRTUAL_ACCOUNT",
        provider: "BCA",
        accountNumber: "",
        accountName: "",
        instructions: "",
        isActive: true,
        sortOrder: rows.length,
      }),
    });
    const data = (await res.json()) as { ok: boolean; method?: PaymentMethodRow; message?: string };
    setBusy(false);
    if (!data.ok || !data.method) {
      showToast(data.message ?? "Gagal menambah metode.", "error");
      return;
    }
    setRows((prev) => [...prev, data.method as PaymentMethodRow]);
    showToast("Metode ditambahkan.");
  }

  async function saveRow(row: PaymentMethodRow) {
    // Validasi di sisi admin sebelum dikirim: bank VA harus didukung agar nomor
    // VA dapat dibuat otomatis (Bab 6 bagian C).
    if (row.type === "VIRTUAL_ACCOUNT") {
      const bank = row.provider.trim().toUpperCase();
      if (!VA_BANKS.some((b) => b.toUpperCase() === bank)) {
        showToast(`Bank VA harus ${VA_BANKS.join(", ")}. Sekarang: "${row.provider}".`, "error");
        return;
      }
    }
    setBusy(true);
    const res = await fetch("/api/admin/payment-methods", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: row.id,
        patch: {
          type: row.type,
          provider: row.provider,
          logoUrl: row.logoUrl,
          accountNumber: row.accountNumber,
          accountName: row.accountName,
          instructions: row.instructions,
          isActive: row.isActive,
          sortOrder: row.sortOrder,
        },
      }),
    });
    const data = (await res.json()) as { ok: boolean; message?: string };
    setBusy(false);
    showToast(data.ok ? "Metode disimpan." : (data.message ?? "Gagal menyimpan."), data.ok ? "success" : "error");
  }

  /** Aktifkan/nonaktifkan langsung tanpa menekan Simpan (Bab 6 bagian C). */
  async function toggleActive(row: PaymentMethodRow) {
    const next = !row.isActive;
    update(row.id, { isActive: next });
    setBusy(true);
    const res = await fetch("/api/admin/payment-methods", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: row.id, patch: { isActive: next } }),
    });
    const data = (await res.json()) as { ok: boolean; message?: string };
    setBusy(false);
    if (!data.ok) {
      update(row.id, { isActive: !next });
      showToast(data.message ?? "Gagal mengubah status metode.", "error");
      return;
    }
    showToast(next ? "Metode diaktifkan." : "Metode dinonaktifkan.");
  }

  async function uploadLogo(row: PaymentMethodRow, file: File) {
    setBusy(true);
    const form = new FormData();
    form.set("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: form });
    const data = await res.json() as { ok: boolean; url?: string; message?: string };
    setBusy(false);
    if (!data.ok || !data.url) {
      showToast(data.message ?? "Gagal mengunggah logo.", "error");
      return;
    }
    update(row.id, { logoUrl: data.url });
    showToast("Logo terunggah. Tekan Simpan untuk menyimpan.");
  }

  async function removeRow(id: string) {
    setBusy(true);
    const res = await fetch("/api/admin/payment-methods", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    const data = (await res.json()) as { ok: boolean; message?: string };
    setBusy(false);
    if (!data.ok) {
      showToast(data.message ?? "Gagal menghapus metode.", "error");
      return;
    }
    setRows((prev) => prev.filter((r) => r.id !== id));
    showToast("Metode dihapus.");
  }

  return (
    <Card
      title="Pengaturan Pembayaran"
      action={
        <button type="button" onClick={addRow} disabled={busy} className="btn btn-secondary">
          <Plus aria-hidden="true" size={16} />
          Tambah Metode
        </button>
      }
      className="lg:col-span-2"
    >
      <p className="mb-4 text-xs text-cocoa-500">
        Metode aktif otomatis muncul di Checkout dan Pembayaran pelanggan.
        Gunakan jenis <strong>Virtual Account</strong> dengan nama bank BCA, BNI,
        BRI, Mandiri, atau Permata agar nomor VA dibuat otomatis oleh payment
        gateway. Transaksi lama menyimpan nomor VA saat pembayaran dibuat,
        sehingga mengubah metode tidak mengubah transaksi lama.
      </p>
      {rows.length === 0 ? (
        <p className="text-sm text-cocoa-500">Belum ada metode. Tambahkan metode pertama.</p>
      ) : (
        <div className="space-y-4">
          {rows.map((row) => (
            <div key={row.id} className="rounded-[12px] border border-plum-100 p-4">
              <div className="grid gap-3 md:grid-cols-2">
                <Dropdown
                  label="Jenis pembayaran"
                  value={row.type}
                  onChange={(v) => update(row.id, { type: v })}
                  options={TYPE_OPTIONS}
                />
                {row.type === "VIRTUAL_ACCOUNT" ? (
                  <Dropdown
                    label="Bank Virtual Account"
                    value={VA_BANKS.includes(row.provider.toUpperCase()) ? row.provider.toUpperCase() : "BCA"}
                    onChange={(v) => update(row.id, { provider: v })}
                    options={VA_BANKS.map((bank) => ({ value: bank, label: bank }))}
                  />
                ) : (
                  <Field id={`prov-${row.id}`} label="Nama penyedia" value={row.provider} onChange={(v) => update(row.id, { provider: v })} />
                )}
                <Field id={`acc-${row.id}`} label="Nomor rekening / tujuan" value={row.accountNumber} onChange={(v) => update(row.id, { accountNumber: v })} />
                <Field id={`own-${row.id}`} label="Nama pemilik rekening" value={row.accountName} onChange={(v) => update(row.id, { accountName: v })} />
                <div>
                  <Field id={`logo-${row.id}`} label="Logo metode (URL atau unggah)" value={row.logoUrl} onChange={(v) => update(row.id, { logoUrl: v })} />
                  <label className="btn btn-secondary mt-2 inline-flex cursor-pointer items-center gap-2">
                    <Upload aria-hidden="true" size={16} />
                    Unggah Logo
                    <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" disabled={busy} onChange={(event) => { const file = event.target.files?.[0]; if (file) void uploadLogo(row, file); event.currentTarget.value = ""; }} />
                  </label>
                </div>
                <Field id={`inst-${row.id}`} label="Instruksi pembayaran" value={row.instructions} onChange={(v) => update(row.id, { instructions: v })} />
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => toggleActive(row)}
                  disabled={busy}
                  aria-pressed={row.isActive}
                  className={row.isActive ? "btn btn-primary" : "btn btn-secondary"}
                >
                  {row.isActive ? "Aktif" : "Nonaktif"}
                </button>
                <div className="flex gap-2">
                  <button type="button" onClick={() => saveRow(row)} disabled={busy} className="btn btn-secondary">
                    <Save aria-hidden="true" size={16} />
                    Simpan
                  </button>
                  <button
                    type="button"
                    onClick={() => removeRow(row.id)}
                    disabled={busy}
                    className="btn btn-ghost text-error"
                  >
                    <Trash2 aria-hidden="true" size={16} />
                    Hapus
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
