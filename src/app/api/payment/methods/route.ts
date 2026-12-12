import { getActivePaymentMethods } from "@/lib/payment-methods";

/**
 * Daftar metode pembayaran aktif untuk halaman Checkout dan Pembayaran
 * pelanggan. Hanya metode aktif yang dikembalikan (Bab 6 bagian C).
 */
export async function GET() {
  const methods = await getActivePaymentMethods();
  return Response.json({ ok: true, methods });
}
