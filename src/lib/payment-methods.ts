import { prisma } from "@/lib/prisma";

export interface PaymentMethodView {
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

/** Metode pembayaran aktif untuk halaman pelanggan (Bab 6 bagian C). */
export async function getActivePaymentMethods(): Promise<PaymentMethodView[]> {
  const rows = await prisma.paymentMethod.findMany({
    where: {
      isActive: true,
      OR: [
        { type: { not: "VIRTUAL_ACCOUNT" } },
        { provider: { in: ["BCA", "BNI", "BRI", "MANDIRI", "PERMATA"] } },
      ],
    },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
  return rows.map((r) => ({
    id: r.id,
    type: r.type,
    provider: r.provider,
    logoUrl: r.logoUrl,
    accountNumber: r.accountNumber,
    accountName: r.accountName,
    instructions: r.instructions,
    isActive: r.isActive,
    sortOrder: r.sortOrder,
  }));
}

export const PAYMENT_METHOD_TYPE_LABEL: Record<string, string> = {
  TRANSFER_MANUAL: "Transfer Manual",
  QRIS: "QRIS",
  VIRTUAL_ACCOUNT: "Virtual Account",
  E_WALLET: "E-Wallet",
  GATEWAY: "Payment Gateway",
};

/**
 * Periksa apakah pembayaran Virtual Account siap dipakai. Dipakai checkout
 * untuk mencegah pesanan dibuat bila pelanggan tidak punya cara membayar
 * (Bab 6 bagian C dan P).
 */
export async function virtualAccountReady(): Promise<{
  ready: boolean;
  reason: "ok" | "no-method" | "no-gateway";
}> {
  const count = await prisma.paymentMethod.count({
    where: {
      isActive: true,
      type: "VIRTUAL_ACCOUNT",
      provider: { in: ["BCA", "BNI", "BRI", "MANDIRI", "PERMATA"] },
    },
  });
  if (count === 0) return { ready: false, reason: "no-method" };
  if (!process.env.MIDTRANS_SERVER_KEY) return { ready: false, reason: "no-gateway" };
  return { ready: true, reason: "ok" };
}
