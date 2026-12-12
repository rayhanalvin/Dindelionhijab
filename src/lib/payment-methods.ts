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
    where: { isActive: true },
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
