import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse } from "@/lib/api";
import { requireUser } from "@/lib/current-user";

/**
 * Tracking resi. Bila RAJAONGKIR_API_KEY tersedia, status diambil dari API
 * ekspedisi. Bila tidak, status manual dari admin yang dipakai (Task 3.3).
 */
export async function GET(request: Request) {
  try {
    const user = await requireUser();
    const url = new URL(request.url);
    const nomor = url.searchParams.get("nomor") ?? "";
    if (!nomor) {
      return NextResponse.json({ ok: false, message: "Nomor pesanan wajib diisi." }, { status: 400 });
    }
    const order = await prisma.order.findFirst({
      where: { orderNumber: nomor, ...(user.role === "ADMIN" ? {} : { userId: user.id }) },
      include: { shipment: true },
    });
    if (!order?.shipment) {
      return NextResponse.json({ ok: true, tracking: null, message: "Belum ada resi. Admin dapat mengisi resi manual." });
    }

    const shipment = order.shipment;
    const apiKey = process.env.RAJAONGKIR_API_KEY;
    if (apiKey && shipment.resi) {
      try {
        const res = await fetch(
          `https://api.rajaongkir.com/starter/waybill?waybill=${encodeURIComponent(shipment.resi)}&courier=${encodeURIComponent(shipment.courier.toLowerCase())}`,
          { headers: { key: apiKey } },
        );
        if (res.ok) {
          const data = (await res.json()) as {
            rajaongkir?: { result?: { delivered?: boolean; summary?: { status?: string }; manifest?: { manifest_description?: string; manifest_date?: string; manifest_time?: string }[] } };
          };
          const result = data.rajaongkir?.result;
          if (result) {
            const history = (result.manifest ?? []).map((m) => ({
              time: `${m.manifest_date ?? ""} ${m.manifest_time ?? ""}`.trim(),
              description: m.manifest_description ?? "",
            }));
            await prisma.shipment.update({
              where: { orderId: order.id },
              data: {
                trackingStatus: result.summary?.status ?? shipment.trackingStatus,
                lastTracking: history as unknown as object,
              },
            });
            return NextResponse.json({ ok: true, tracking: { resi: shipment.resi, courier: shipment.courier, status: result.summary?.status, history } });
          }
        }
      } catch (error) {
        console.error("[tracking] gagal memuat dari RajaOngkir", error);
      }
    }

    return NextResponse.json({
      ok: true,
      tracking: {
        resi: shipment.resi,
        courier: shipment.courier,
        status: shipment.trackingStatus,
        history: (shipment.lastTracking as { time: string; description: string }[] | null) ?? [],
      },
      message: apiKey ? undefined : "RAJAONGKIR_API_KEY belum diisi. Status manual dipakai.",
    });
  } catch (error) {
    return errorResponse(error);
  }
}
