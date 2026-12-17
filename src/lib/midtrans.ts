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

export async function getMidtransTransactionStatus(orderId: string): Promise<{
  ok: boolean;
  transactionStatus?: string;
  fraudStatus?: string;
  grossAmount?: number;
  transactionId?: string;
  message?: string;
}> {
  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  if (!serverKey) return { ok: false, message: "Pembayaran gateway belum siap." };
  const auth = Buffer.from(`${serverKey}:`).toString("base64");
  try {
    const res = await fetch(midtransCoreUrl(`/${encodeURIComponent(orderId)}/status`), {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `Basic ${auth}` },
      cache: "no-store",
    });
    const data = await res.json() as {
      transaction_status?: string;
      fraud_status?: string;
      gross_amount?: string;
      transaction_id?: string;
      status_message?: string;
    };
    if (!res.ok) return { ok: false, message: data.status_message ?? "Status pembayaran belum dapat diperiksa." };
    return {
      ok: true,
      transactionStatus: data.transaction_status,
      fraudStatus: data.fraud_status,
      grossAmount: data.gross_amount ? Number(data.gross_amount) : undefined,
      transactionId: data.transaction_id,
    };
  } catch {
    return { ok: false, message: "Status pembayaran belum dapat diperiksa." };
  }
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
export interface VaChargeResult {
  ok: boolean;
  bank?: string;
  accountNumber?: string;
  accountName?: string;
  instructions?: string;
  transactionId?: string;
  expiredAt?: Date;
  message?: string;
  raw?: unknown;
}

export async function createVirtualAccount(params: {
  orderId: string;
  grossAmount: number;
  customerName: string;
  customerEmail: string;
  bank: "bca" | "bni" | "bri" | "mandiri" | "permata";
  items: { id: string; name: string; price: number; quantity: number }[];
}): Promise<VaChargeResult> {
  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  if (!serverKey) return { ok: false, message: "MIDTRANS_SERVER_KEY belum diisi." };

  const auth = Buffer.from(`${serverKey}:`).toString("base64");
  try {
    const res = await fetch(midtransCoreUrl("/charge"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Basic ${auth}`,
      },
      body: JSON.stringify({
        payment_type: "bank_transfer",
        transaction_details: { order_id: params.orderId, gross_amount: params.grossAmount },
        customer_details: { first_name: params.customerName, email: params.customerEmail },
        item_details: params.items,
        bank_transfer: { bank: params.bank },
        expiry: { start_time: new Date().toISOString().replace("Z", "+00:00"), unit: "hours", duration: 24 },
      }),
    });

    const data = (await res.json()) as {
      status_code?: string;
      status_message?: string;
      transaction_id?: string;
      expiry_time?: string;
      va_numbers?: { bank: string; va_number: string }[];
      permata_va_number?: string;
      biller_code?: string;
      bill_key?: string;
    };
    if (!res.ok || data.status_code?.startsWith("4") || data.status_code?.startsWith("5")) {
      return { ok: false, message: data.status_message ?? "Midtrans menolak permintaan VA." };
    }

    const va = data.va_numbers?.[0];
    const accountNumber = params.bank === "mandiri"
      ? `${data.biller_code ?? ""}${data.bill_key ? `-${data.bill_key}` : ""}`
      : params.bank === "permata"
        ? data.permata_va_number
        : va?.va_number;
    if (!accountNumber) return { ok: false, message: "Midtrans tidak mengembalikan nomor VA." };

    const bankLabel = params.bank.toUpperCase();
    const expiredAt = data.expiry_time ? new Date(data.expiry_time) : new Date(Date.now() + 24 * 60 * 60 * 1000);
    return {
      ok: true,
      bank: bankLabel,
      accountNumber,
      accountName: bankLabel,
      instructions: `Transfer tepat ${params.grossAmount} melalui ${bankLabel} ke nomor VA ${accountNumber} sebelum batas waktu 24 jam.`,
      transactionId: data.transaction_id,
      expiredAt,
      raw: data,
    };
  } catch {
    return { ok: false, message: "Layanan pembayaran sementara tidak dapat dijangkau. Silakan coba lagi." };
  }
}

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
