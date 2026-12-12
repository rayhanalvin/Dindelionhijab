import { StatusBadge } from "@/components/ui/badges";
import { ReturnForm } from "@/components/account/return-form";
import { requireUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { formatDateShort, formatRupiah } from "@/lib/format";
import { RETURN_STATUS_LABEL } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ReturnRefundPage() {
  const user = await requireUser();

  const eligible = await prisma.order.findMany({
    where: { userId: user.id, status: { in: ["DELIVERED", "COMPLETED"] } },
    select: { id: true, orderNumber: true },
  });

  const returns = await prisma.returnRequest.findMany({
    where: { userId: user.id },
    include: { order: { select: { orderNumber: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-4">
      <div className="card p-6">
        <h2 className="text-xl">Return & Refund</h2>
        <p className="mt-1 text-sm text-cocoa-600">
          Pengajuan retur maksimal 7 hari setelah pesanan berstatus Delivered.
          Refund dilakukan penuh per pesanan.
        </p>
        {eligible.length > 0 ? <ReturnForm orders={eligible} /> : null}
      </div>

      {returns.length === 0 ? (
        <div className="card px-6 py-12 text-center">
          <h3>Belum ada pengajuan retur</h3>
          <p className="measure mx-auto mt-2 text-sm text-cocoa-600">
            Ajukan retur dari salah satu pesananmu yang sudah Delivered.
          </p>
        </div>
      ) : (
        <ul className="space-y-4">
          {returns.map((req) => (
            <li key={req.id} className="card p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-mono text-sm text-cocoa-800">{req.order.orderNumber}</p>
                <StatusBadge
                  label={RETURN_STATUS_LABEL[req.status]}
                  tone={
                    req.status === "DISETUJUI" || req.status === "SELESAI"
                      ? "success"
                      : req.status === "DITOLAK"
                        ? "error"
                        : "warning"
                  }
                />
              </div>
              <p className="mt-2 text-sm text-cocoa-600">{req.reason}</p>
              <p className="mt-2 text-xs text-cocoa-500">
                Diajukan {formatDateShort(req.createdAt.toISOString())}
                {req.refundAmount !== null && req.refundAmount !== undefined ? ` - refund ${formatRupiah(req.refundAmount)}` : ""}
              </p>
              {req.adminNote ? <p className="mt-2 text-xs text-cocoa-600">Catatan admin: {req.adminNote}</p> : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
