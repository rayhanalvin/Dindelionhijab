import { loadPickupSetting } from "@/lib/data";

/** Pengaturan Ambil Sendiri di Toko untuk halaman Checkout pelanggan. */
export async function GET() {
  const pickup = await loadPickupSetting();
  return Response.json({ ok: true, pickup });
}
