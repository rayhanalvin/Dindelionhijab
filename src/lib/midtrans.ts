import { createHash } from "crypto";

/**
 * Verifikasi signature webhook Midtrans. Dihitung dari SHA512
 * order_id + status_code + gross_amount + server key (Bab 10).
 * Server key hanya ada di variabel lingkungan server.
 */
export function verifyMidtransSignature(input: {
  orderId: string;
  statusCode: string;
  grossAmount: string;
  signatureKey: string;
}): boolean {
  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  if (!serverKey) return false;
  const raw = `${input.orderId}${input.statusCode}${input.grossAmount}${serverKey}`;
  const expected = createHash("sha512").update(raw).digest("hex");
  return expected === input.signatureKey;
}

export function midtransIsProduction(): boolean {
  return process.env.MIDTRANS_IS_PRODUCTION === "true";
}

export function midtransSnapUrl(): string {
  return midtransIsProduction()
    ? "https://app.midtrans.com/snap/v1/transactions"
    : "https://app.sandbox.midtrans.com/snap/v1/transactions";
}

export function midtransCoreUrl(path: string): string {
  return midtransIsProduction()
    ? `https://api.midtrans.com/v2${path}`
    : `https://api.sandbox.midtrans.com/v2${path}`;
}

export function hasMidtransKey(): boolean {
  return Boolean(process.env.MIDTRANS_SERVER_KEY);
}

export interface SnapResult {
  ok: boolean;
  token?: string;
  redirectUrl?: string;
  message?: string;
}

/**
 * Buat transaksi Snap. Bila kunci server belum diisi, mengembalikan
 * ok:false agar UI menampilkan instruksi pembayaran manual (mode uji).
 */
export async function createSnapTransaction(params: {
  orderId: string;
  grossAmount: number;
  customerName: string;
  customerEmail: string;
  items: { id: string; name: string; price: number; quantity: number }[];
}): Promise<SnapResult> {
  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  if (!serverKey) {
    return { ok: false, message: "MIDTRANS_SERVER_KEY belum diisi." };
  }
  const auth = Buffer.from(`${serverKey}:`).toString("base64");
  try {
    const res = await fetch(midtransSnapUrl(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Basic ${auth}`,
      },
      body: JSON.stringify({
        transaction_details: { order_id: params.orderId, gross_amount: params.grossAmount },
        customer_details: { first_name: params.customerName, email: params.customerEmail },
        item_details: params.items,
      }),
    });
    if (!res.ok) {
      const text = await res.text();
      return { ok: false, message: `Midtrans menolak permintaan: ${text.slice(0, 160)}` };
    }
    const data = (await res.json()) as { token: string; redirect_url: string };
    return { ok: true, token: data.token, redirectUrl: data.redirect_url };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Gagal menghubungi Midtrans." };
  }
}

/** Refund penuh lewat API refund Midtrans (Bab 6 bagian P). */
export async function refundMidtransTransaction(
  providerOrderId: string,
  amount: number,
  reason: string,
): Promise<{ ok: boolean; message?: string; refundId?: string }> {
  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  if (!serverKey) return { ok: false, message: "MIDTRANS_SERVER_KEY belum diisi." };
  const auth = Buffer.from(`${serverKey}:`).toString("base64");
  try {
    const res = await fetch(midtransCoreUrl(`/${providerOrderId}/refund`), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Basic ${auth}`,
      },
      body: JSON.stringify({ refund_key: `${providerOrderId}-refund`, amount, reason }),
    });
    const data = (await res.json()) as { refund_key?: string; status_code?: string; status_message?: string };
    if (data.status_code && !data.status_code.startsWith("2")) {
      return { ok: false, message: data.status_message ?? "Refund ditolak Midtrans." };
    }
    return { ok: true, refundId: data.refund_key };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Gagal menghubungi Midtrans." };
  }
}
