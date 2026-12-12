import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/api";
import { loadShippingSetting } from "@/lib/data";
import { computeShipping } from "@/lib/orders";

const courierServices: Record<string, { service: string; eta: string }[]> = {
  JNE: [
    { service: "REG", eta: "2 sampai 3 hari" },
    { service: "YES", eta: "1 hari" },
  ],
  SiCepat: [{ service: "REG", eta: "2 sampai 4 hari" }],
  "J&T Express": [{ service: "EZ", eta: "3 sampai 4 hari" }],
};

/**
 * Daftar ekspedisi dan ongkir dari server. Ongkir memakai perhitungan berdasarkan
 * berat. Bila RAJAONGKIR_API_KEY tersedia, perhitungan dapat ditingkatkan pada
 * Tahap 3 tanpa mengubah klien (Bab 10, Task 2.7).
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { weightGram?: number };
    const weightGram = body.weightGram ?? 500;
    const enabled = (await loadShippingSetting()) ?? { jne: true, sic: true, jnt: false };
    const map: Record<string, string> = { JNE: "jne", SiCepat: "sic", "J&T Express": "jnt" };

    const options = Object.entries(courierServices)
      .filter(([name]) => enabled[map[name] as keyof typeof enabled] !== false)
      .flatMap(([name, services]) =>
        services.map((s) => ({
          courier: name,
          service: s.service,
          eta: s.eta,
          cost: computeShipping(name, s.service, weightGram),
        })),
      );

    return NextResponse.json({ ok: true, options });
  } catch (error) {
    return errorResponse(error);
  }
}
