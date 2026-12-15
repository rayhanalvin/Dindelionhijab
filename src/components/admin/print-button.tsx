"use client";

import { Printer } from "lucide-react";

/** Tombol cetak label pengiriman (dipakai halaman /cetak). */
export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="btn btn-primary">
      <Printer aria-hidden="true" size={16} />
      Cetak Label
    </button>
  );
}
