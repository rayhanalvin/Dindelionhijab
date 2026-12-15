import { NextResponse } from "next/server";

/**
 * Unggah bukti transfer manual sudah TIDAK dipakai lagi (Bab 6 bagian P).
 * Pembayaran kini memakai Virtual Account gateway resmi dan diverifikasi
 * otomatis lewat webhook. Endpoint ini ditutup agar tidak ada pembayaran palsu.
 */
export async function POST() {
  return NextResponse.json(
    {
      ok: false,
      message:
        "Unggah bukti transfer manual tidak dipakai lagi. Pembayaran memakai Virtual Account dan terverifikasi otomatis.",
    },
    { status: 410 },
  );
}
