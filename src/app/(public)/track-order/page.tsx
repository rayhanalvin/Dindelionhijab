"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CustomerPage } from "@/components/layout/customer-guard";
import { Field, FormError } from "@/components/auth/auth-form";

export default function TrackOrderPage() {
  const router = useRouter();
  const [number, setNumber] = useState("");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const value = number.trim().toUpperCase();
    if (!value) {
      setError("Masukkan nomor pesanan.");
      return;
    }
    const res = await fetch(`/api/track-order?nomor=${encodeURIComponent(value)}`);
    const data = (await res.json()) as { ok: boolean; found?: boolean; message?: string };
    if (!data.ok || !data.found) {
      setError("Pesanan tidak ditemukan. Periksa kembali nomor pesananmu.");
      return;
    }
    router.push(`/track-order/${encodeURIComponent(value)}`);
  }

  return (
    <CustomerPage title="Track Order" subtitle="Masukkan nomor pesanan untuk melihat resi, ekspedisi, dan status.">
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <form onSubmit={submit} noValidate className="card space-y-4 p-6">
          {error ? <FormError message={error} /> : null}
          <Field
            id="nomor"
            label="Nomor pesanan"
            value={number}
            onChange={setNumber}
            placeholder="DH-YYYYMMDD-XXXXX"
            required
          />
          <button type="submit" className="btn btn-primary">
            Lacak Pesanan
          </button>
        </form>
        <aside className="card p-6">
          <h2 className="text-lg">Catatan</h2>
          <p className="mt-3 text-sm text-cocoa-600">
            Kamu juga bisa membuka pesanan langsung dari halaman My Orders di
            Account Menu. Pelanggan hanya dapat melihat pesanan miliknya.
          </p>
        </aside>
      </div>
    </CustomerPage>
  );
}
