import { StatusBadge } from "@/components/ui/badges";
import { requireUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { formatDateShort, formatRupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function MyVouchersPage() {
  const user = await requireUser();
  const now = new Date();

  const publicVouchers = await prisma.voucher.findMany({
    where: { scope: "PUBLIK", isActive: true, endAt: { gt: now } },
    orderBy: { endAt: "asc" },
  });

  const assigned = await prisma.voucherAssignment.findMany({
    where: { userId: user.id },
    include: { voucher: true },
  });

  const list = [
    ...publicVouchers.map((v) => ({ voucher: v, used: false })),
    ...assigned
      .filter((a) => a.voucher.isActive && a.voucher.endAt > now)
      .map((a) => ({ voucher: a.voucher, used: a.usedAt !== null })),
  ];

  return (
    <div className="space-y-4">
      <div className="card p-6">
        <h2 className="text-xl">My Vouchers</h2>
        <p className="mt-1 text-sm text-cocoa-600">
          Voucher publik yang aktif dan voucher khusus untuk akunmu.
        </p>
      </div>

      {list.length === 0 ? (
        <div className="card px-6 py-12 text-center">
          <h3>Belum ada voucher berlaku</h3>
          <p className="measure mx-auto mt-2 text-sm text-cocoa-600">Voucher baru akan tampil di sini.</p>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {list.map(({ voucher, used }) => (
            <li key={voucher.id} className="card p-5">
              <div className="flex items-start justify-between gap-3">
                <span className="rounded-[8px] border border-dashed border-plum-600 px-3 py-1 font-mono text-sm text-plum-700">
                  {voucher.code}
                </span>
                <StatusBadge
                  label={
                    used ? "Sudah dipakai" : voucher.scope === "PUBLIK" ? "Publik" : "Khusus Akun"
                  }
                  tone={used ? "neutral" : voucher.scope === "PUBLIK" ? "neutral" : "brand"}
                />
              </div>
              <p className="mt-3 font-medium text-cocoa-800">
                {voucher.type === "NOMINAL" ? `Potongan ${formatRupiah(voucher.value)}` : `Diskon ${voucher.value}%`}
              </p>
              <p className="text-xs text-cocoa-500">
                Minimal belanja {formatRupiah(voucher.minSpend)}
                {voucher.quota !== null ? ` - sisa kuota ${voucher.quota - voucher.usedCount}` : " - tanpa batas kuota"}
              </p>
              <p className="mt-2 text-xs text-cocoa-500">
                Berlaku {formatDateShort(voucher.startAt.toISOString())} sampai {formatDateShort(voucher.endAt.toISOString())}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
