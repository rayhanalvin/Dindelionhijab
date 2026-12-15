import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PrintButton } from "@/components/admin/print-button";

import { getCurrentUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { loadStoreSetting } from "@/lib/data";
import { formatRupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Label Pengiriman",
  robots: { index: false },
};

/**
 * Label pengiriman siap cetak (Bab 6 bagian S). Hanya admin yang dapat membuka.
 * Halaman ini sengaja di luar layout admin agar tampil bersih saat dicetak.
 */
export default async function ShippingLabelPage({
  params,
}: {
  params: Promise<{ nomorPesanan: string }>;
}) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") redirect("/login?dari=/cetak");

  const { nomorPesanan } = await params;
  const decoded = decodeURIComponent(nomorPesanan);
  const [order, store] = await Promise.all([
    prisma.order.findUnique({
      where: { orderNumber: decoded },
      include: { items: true, shipment: true },
    }),
    loadStoreSetting(),
  ]);
  if (!order) notFound();

  const shipment = order.shipment;
  const totalQty = order.items.reduce((sum, item) => sum + item.qty, 0);
  const weightKg = shipment?.weightGram
    ? Math.max(1, Math.round(shipment.weightGram / 1000))
    : Math.max(1, Math.ceil(totalQty * 0.5));

  return (
    <div className="mx-auto max-w-2xl bg-white p-6 text-cocoa-800 print:max-w-none print:p-0">
      <div className="mb-4 flex justify-end no-print">
        <PrintButton />
      </div>

      <div className="border-2 border-cocoa-800 p-5">
        <div className="flex items-start justify-between border-b-2 border-cocoa-800 pb-4">
          <div>
            <p className="font-heading text-2xl text-plum-600">{store?.name ?? "Dindelion Hijab"}</p>
            <p className="text-xs">Pashmina Viscose Modal</p>
            {store?.address ? <p className="mt-1 max-w-xs text-xs">{store.address}</p> : null}
            {store?.whatsapp ? <p className="text-xs">WA {store.whatsapp}</p> : null}
          </div>
          <div className="text-right">
            <p className="text-sm font-medium">{shipment?.courier ?? order.courier ?? "JNE"} {shipment?.service ?? order.courierService ?? "REG"}</p>
            <p className="mt-1 text-xs">No. Pesanan</p>
            <p className="font-mono text-sm">{order.orderNumber}</p>
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs tracking-wide uppercase">Penerima</p>
            <p className="mt-1 font-medium">{order.recipientName}</p>
            <p className="text-sm">{order.whatsapp}</p>
            <p className="mt-1 text-sm">{order.fullAddress}</p>
            <p className="text-sm">
              {order.city}, {order.province} {order.postalCode}
            </p>
          </div>
          <div>
            <p className="text-xs tracking-wide uppercase">Pengirim</p>
            <p className="mt-1 font-medium">{store?.name ?? "Dindelion Hijab"}</p>
            {store?.address ? <p className="text-sm">{store.address}</p> : null}
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between border-t-2 border-dashed border-cocoa-800 pt-4">
          <div>
            <p className="text-xs tracking-wide uppercase">Berat</p>
            <p className="font-heading text-xl">{weightKg} kg</p>
          </div>
          <div className="text-center">
            <p className="text-xs tracking-wide uppercase">Nomor Resi</p>
            <p className="font-mono text-2xl tracking-widest">
              {shipment?.resi ?? "BELUM ADA RESI"}
            </p>
            <p className="mt-1 text-[10px] text-cocoa-500">
              Barcode resmi mengikuti nomor resi dari ekspedisi.
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs tracking-wide uppercase">Jumlah</p>
            <p className="font-heading text-xl">{totalQty} pcs</p>
            <p className="mt-1 text-xs">{formatRupiah(order.total)}</p>
          </div>
        </div>
      </div>

      <p className="mt-3 text-xs text-cocoa-500">
        Label dicetak dari data pesanan dan resi resmi. Nomor resi tidak dibuat
        sistem bila ekspedisi belum mengembalikannya.
      </p>
    </div>
  );
}
