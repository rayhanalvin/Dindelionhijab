import { PageHeader, Card, DataTable, EmptyRow } from "@/components/admin/admin-ui";
import Link from "next/link";
import { Guide } from "@/components/admin/guide";
import { StatusBadge, DemoBadge } from "@/components/ui/badges";
import { OrderActions } from "@/components/admin/order-actions";
import { ShipmentActions } from "@/components/admin/shipment-actions";
import { adminOrders } from "@/lib/admin-queries";
import { formatDateShort, formatRupiah } from "@/lib/format";
import { CHANNEL_LABEL, orderStatusLabel } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const orders = await adminOrders();
  const awaitingApproval = orders.filter((order) => order.status === "PAID" && !order.isDemo);

  return (
    <div>
      <PageHeader
        title="Orders"
        subtitle="Kelola tahapan pesanan, pembayaran, pengiriman, retur, dan refund."
      />
      <Guide title="Petunjuk pengelolaan Orders">
        <ul>
          <li>Ubah tahapan pesanan lewat tombol <strong>Ubah Status</strong> pada tiap baris.</li>
          <li>Tahapan: Pesanan Dibuat, Menunggu Pembayaran, Pembayaran Terverifikasi, Diproses, Dikemas, Dikirim/Siap Diambil, Diterima/Sudah Diambil, Selesai.</li>
          <li>Setiap perubahan otomatis muncul pada timeline pelanggan dan mengirim notifikasi.</li>
          <li>Pesanan dengan metode Ambil di Toko memakai label Siap Diambil / Sudah Diambil.</li>
          <li>Pembayaran terverifikasi otomatis oleh gateway. Persetujuan pemrosesan oleh admin terpisah: tekan <strong>Terima / Proses Pesanan</strong> pada pesanan lunas.</li>
        </ul>
      </Guide>

      {awaitingApproval.length > 0 ? (
        <Card title="Menunggu Persetujuan Admin" className="mb-6">
          <p className="mb-4 text-sm text-cocoa-600">
            {awaitingApproval.length} pesanan sudah lunas dan menunggu persetujuanmu. Setelah disetujui,
            status pelanggan otomatis berubah menjadi Diproses.
          </p>
          <DataTable head={["Nomor", "Penerima", "Status", "Total", "Dibuat", "Aksi"]}>
            {awaitingApproval.map((order) => (
              <tr key={order.id}>
                <td className="px-3 py-3 font-mono text-xs">{order.orderNumber}</td>
                <td className="px-3 py-3">{order.recipientName}</td>
                <td className="px-3 py-3">
                  <StatusBadge label={orderStatusLabel(order.status, order.fulfillment)} tone="brand" />
                </td>
                <td className="px-3 py-3">{formatRupiah(order.total)}</td>
                <td className="px-3 py-3 text-xs text-cocoa-500">{formatDateShort(order.createdAt.toISOString())}</td>
                <td className="px-3 py-3">
                  <div className="flex justify-end gap-3">
                    <OrderActions orderNumber={order.orderNumber} status={order.status} />
                  </div>
                </td>
              </tr>
            ))}
          </DataTable>
        </Card>
      ) : null}

      <Card>
        <DataTable head={["Nomor", "Penerima", "Kanal", "Status", "Total", "Dibuat", "Aksi"]}>
          {orders.length === 0 ? (
            <EmptyRow colSpan={7} label="Belum ada pesanan." />
          ) : (
            orders.map((order) => (
              <tr key={order.id}>
                <td className="px-3 py-3 font-mono text-xs">{order.orderNumber}</td>
                <td className="px-3 py-3">
                  <span className="inline-flex items-center gap-2">
                    {order.recipientName}
                    {order.isDemo ? <DemoBadge /> : null}
                  </span>
                </td>
                <td className="px-3 py-3">
                  {CHANNEL_LABEL[order.channel]}
                  {order.fulfillment === "PICKUP" ? " - Ambil di Toko" : ""}
                </td>
                <td className="px-3 py-3">
                  <StatusBadge
                    label={orderStatusLabel(order.status, order.fulfillment)}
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
                  <div className="flex flex-col items-end gap-2">
                    <OrderActions orderNumber={order.orderNumber} status={order.status} />
                    <ShipmentActions
                      orderNumber={order.orderNumber}
                      fulfillment={order.fulfillment}
                      shipment={
                        order.shipment
                          ? {
                              courier: order.shipment.courier,
                              service: order.shipment.service,
                              resi: order.shipment.resi,
                              trackingStatus: order.shipment.trackingStatus,
                              provider: order.shipment.provider,
                              pickupType: order.shipment.pickupType,
                              labelUrl: order.shipment.labelUrl,
                              bookable: order.shipment.bookable,
                            }
                          : null
                      }
                    />
                    <Link href={`/invoice/${encodeURIComponent(order.orderNumber)}`} className="text-xs text-plum-700 underline">
                      Invoice
                    </Link>
                  </div>
                </td>
              </tr>
            ))
          )}
        </DataTable>
      </Card>
    </div>
  );
}
