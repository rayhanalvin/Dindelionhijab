import { PageHeader, Card, DataTable, EmptyRow } from "@/components/admin/admin-ui";
import { StatusBadge } from "@/components/ui/badges";
import { OrderActions } from "@/components/admin/order-actions";
import { adminOrders } from "@/lib/admin-queries";
import { formatDateShort, formatRupiah } from "@/lib/format";
import { CHANNEL_LABEL, ORDER_STATUS_LABEL } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const orders = await adminOrders();

  return (
    <div>
      <PageHeader
        title="Orders"
        subtitle="Kelola pesanan, pembayaran, pengiriman, retur, refund, invoice, packing list, dan label."
      />

      <Card>
        <DataTable head={["Nomor", "Penerima", "Kanal", "Status", "Total", "Dibuat", "Aksi"]}>
          {orders.length === 0 ? (
            <EmptyRow colSpan={7} label="Belum ada pesanan." />
          ) : (
            orders.map((order) => (
              <tr key={order.id}>
                <td className="px-3 py-3 font-mono text-xs">{order.orderNumber}</td>
                <td className="px-3 py-3">{order.recipientName}</td>
                <td className="px-3 py-3">{CHANNEL_LABEL[order.channel]}</td>
                <td className="px-3 py-3">
                  <StatusBadge
                    label={ORDER_STATUS_LABEL[order.status]}
                    tone={
                      order.status === "CANCELLED" || order.status === "REFUNDED"
                        ? "error"
                        : order.status === "COMPLETED"
                          ? "success"
                          : "brand"
                    }
                  />
                </td>
                <td className="px-3 py-3">{formatRupiah(order.total)}</td>
                <td className="px-3 py-3 text-xs text-cocoa-500">{formatDateShort(order.createdAt.toISOString())}</td>
                <td className="px-3 py-3">
                  <div className="flex justify-end gap-3">
                    <OrderActions orderNumber={order.orderNumber} status={order.status} />
                  </div>
                </td>
              </tr>
            ))
          )}
        </DataTable>
      </Card>

      <p className="mt-4 text-xs text-cocoa-500">
        Perpindahan status hanya mengikuti urutan Pending Payment sampai Completed.
        Admin tidak dapat melompati status. Pesanan manual mengurangi stok saat
        disimpan sebagai Paid. Refund penuh dilakukan dari pesanan yang sudah Paid.
      </p>
    </div>
  );
}
