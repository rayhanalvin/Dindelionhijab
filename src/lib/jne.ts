/**
 * Integrasi pengiriman JNE (Bab 6 bagian S). Server memakai kredensial dari
 * variabel lingkungan sehingga tidak ada kunci di klien.
 *
 * Jalur yang didukung: API agregator logistik resmi (mis. Shipper/Biteship)
 * yang menyediakan pemesanan pickup/drop-off dan pelacakan JNE. Tanpa
 * kredensial, fungsi mengembalikan { ok: false } sehingga admin memakai input
 * resi manual. Tidak ada resi fiktif yang dibuat.
 */

export interface JneRatesResult {
  ok: boolean;
  options?: { service: string; label: string; cost: number; eta: string }[];
  message?: string;
}

export interface JneBookingResult {
  ok: boolean;
  resi?: string;
  bookingId?: string;
  trackingId?: string;
  labelUrl?: string;
  status?: string;
  message?: string;
}

export interface JneTrackResult {
  ok: boolean;
  status?: string;
  history?: { time: string; description: string }[];
  message?: string;
}

function aggregatorBaseUrl(): string | null {
  return process.env.JNE_AGGREGATOR_BASE_URL?.replace(/\/$/, "") ?? null;
}

function aggregatorKey(): string | null {
  return process.env.JNE_AGGREGATOR_API_KEY ?? null;
}

export function hasJneAggregator(): boolean {
  return Boolean(aggregatorBaseUrl() && aggregatorKey());
}

/** Nomor resi yang dihasilkan agregator tidak boleh dipalsukan; tanpa kredensial
 * pengembalian selalu ok:false sehingga admin mengisi resi asli secara manual. */
function normalizedService(service: string): string {
  return service.trim().toUpperCase();
}

/** Cek tarif JNE berdasarkan alamat tujuan, berat, dan layanan (Bab 6 S). */
export async function fetchJneRates(params: {
  originCity: string;
  destinationCity: string;
  weightGram: number;
  services?: string[];
}): Promise<JneRatesResult> {
  const base = aggregatorBaseUrl();
  const key = aggregatorKey();
  if (!base || !key) {
    return { ok: false, message: "JNE_AGGREGATOR_BASE_URL dan JNE_AGGREGATOR_API_KEY belum diisi." };
  }
  try {
    const res = await fetch(`${base}/rates`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        courier: "jne",
        origin: params.originCity,
        destination: params.destinationCity,
        weight: Math.max(1, Math.round(params.weightGram / 1000) * 1000),
      }),
    });
    if (!res.ok) {
      return { ok: false, message: `Agregator menolak permintaan tarif (${res.status}).` };
    }
    const data = (await res.json()) as {
      rates?: { service: string; label?: string; cost: number; eta?: string }[];
    };
    const options = (data.rates ?? []).map((rate) => ({
      service: normalizedService(rate.service),
      label: rate.label ?? normalizedService(rate.service),
      cost: Math.round(rate.cost),
      eta: rate.eta ?? "",
    }));
    return { ok: true, options };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Gagal menghubungi agregator." };
  }
}

/** Buat pengiriman JNE resmi. Mendukung pickup atau drop-off (Bab 6 S). */
export async function createJneShipment(params: {
  orderId: string;
  courier: string;
  service: string;
  weightGram: number;
  pickupType?: "PICKUP" | "DROP_OFF";
  senderName: string;
  senderPhone: string;
  senderAddress: string;
  senderCity: string;
  senderPostalCode: string;
  recipientName: string;
  recipientPhone: string;
  recipientAddress: string;
  recipientCity: string;
  recipientPostalCode: string;
  items: { name: string; qty: number; price: number }[];
}): Promise<JneBookingResult> {
  const base = aggregatorBaseUrl();
  const key = aggregatorKey();
  if (!base || !key) {
    return { ok: false, message: "Kredensial agregator JNE belum diisi. Buat pengiriman manual atau isi kredensial." };
  }
  try {
    const res = await fetch(`${base}/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        reference_id: params.orderId,
        courier: "jne",
        service: params.service,
        weight: Math.max(1, Math.round(params.weightGram / 1000) * 1000),
        is_pickup: params.pickupType === "PICKUP",
        origin: {
          name: params.senderName,
          phone: params.senderPhone,
          address: params.senderAddress,
          city: params.senderCity,
          postal_code: params.senderPostalCode,
        },
        destination: {
          name: params.recipientName,
          phone: params.recipientPhone,
          address: params.recipientAddress,
          city: params.recipientCity,
          postal_code: params.recipientPostalCode,
        },
        items: params.items.map((item) => ({ name: item.name, quantity: item.qty, value: item.price })),
      }),
    });
    const data = (await res.json()) as {
      ok?: boolean;
      tracking_number?: string;
      awb?: string;
      tracking_id?: string;
      order_id?: string;
      label_url?: string;
      status?: string;
      error?: string;
      message?: string;
    };
    if (!res.ok || data.error || data.ok === false) {
      return { ok: false, message: data.error ?? data.message ?? "Agregator menolak pemesanan pengiriman." };
    }
    const resi = data.tracking_number ?? data.awb;
    if (!resi) return { ok: false, message: "Agregator tidak mengembalikan nomor resi." };
    return {
      ok: true,
      resi,
      bookingId: data.order_id,
      trackingId: data.tracking_id,
      labelUrl: data.label_url,
      status: data.status ?? "Pemesanan diterima",
    };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Gagal menghubungi agregator." };
  }
}

/** Sinkronkan status perjalanan paket JNE dari agregator (Bab 6 S). */
export async function trackJneShipment(resi: string): Promise<JneTrackResult> {
  const base = aggregatorBaseUrl();
  const key = aggregatorKey();
  if (!base || !key) return { ok: false, message: "Kredensial agregator JNE belum diisi." };
  try {
    const res = await fetch(`${base}/tracking?awb=${encodeURIComponent(resi)}&courier=jne`, {
      headers: { Authorization: `Bearer ${key}` },
    });
    if (!res.ok) return { ok: false, message: `Agregator menolak pelacakan (${res.status}).` };
    const data = (await res.json()) as {
      status?: string;
      history?: { time?: string; description?: string; note?: string }[];
    };
    return {
      ok: true,
      status: data.status,
      history: (data.history ?? []).map((h) => ({
        time: h.time ?? "",
        description: h.description ?? h.note ?? "",
      })),
    };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Gagal menghubungi agregator." };
  }
}
