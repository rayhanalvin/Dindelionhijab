import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/api";
import { loadShippingSetting } from "@/lib/data";
import { buildShippingOptions } from "@/lib/shipping";

/**
 * Daftar ekspedisi dan ongkir dari server (Bab 6 bagian O, Bab 10).
 * Tarif JNE resmi dipakai bila kredensial agregator tersedia, berdasarkan
 * alamat tujuan, berat, dan layanan; jika tidak, perhitungan berbasis berat.
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      weightGram?: number;
      city?: string;
      postalCode?: string;
      province?: string;
    };
    const weightGram = body.weightGram ?? 500;
    const enabled = (await loadShippingSetting()) ?? { jne: true, sic: true, jnt: false };

    const { options, source } = await buildShippingOptions({
      weightGram,
      city: body.city,
      postalCode: body.postalCode,
      enabled,
    });

    return NextResponse.json({ ok: true, options, source });
  } catch (error) {
    return errorResponse(error);
  }
}
