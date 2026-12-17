import { computeShipping } from "@/lib/orders";
import { fetchJneRates, hasJneAggregator } from "@/lib/jne";

export interface ShippingOption {
  courier: string;
  service: string;
  eta: string;
  cost: number;
}

const COURIER_SERVICES: Record<string, { service: string; eta: string }[]> = {
  JNE: [
    { service: "REG", eta: "2 sampai 3 hari" },
    { service: "YES", eta: "1 hari" },
  ],
  SiCepat: [{ service: "REG", eta: "2 sampai 4 hari" }],
  "J&T Express": [{ service: "EZ", eta: "3 sampai 4 hari" }],
};

const ENABLED_KEY: Record<string, string> = { JNE: "jne", SiCepat: "sic", "J&T Express": "jnt" };

/**
 * Hitung opsi ongkir di server (Bab 6 bagian O, Bab 10). Tarif JNE diambil dari
 * agregator resmi bila kredensial tersedia; jika tidak, perhitungan berbasis
 * berat dipakai. Dipakai oleh endpoint shipping dan checkout agar ongkir
 * diputuskan server, bukan klien (Bab 8).
 */
export async function buildShippingOptions(input: {
  weightGram: number;
  city?: string;
  postalCode?: string;
  enabled: Record<string, boolean>;
  services?: string[];
}): Promise<{ options: ShippingOption[]; source: string }> {
  const destination = input.city?.trim() || input.postalCode?.trim() || "";
  const jneEnabled = input.enabled.jne !== false;
  let jneRates: Map<string, { cost: number; eta: string }> | null = null;
  if (hasJneAggregator() && destination && jneEnabled) {
    const rates = await fetchJneRates({
      originCity: process.env.JNE_ORIGIN_CITY ?? "",
      destinationCity: destination,
      weightGram: input.weightGram,
      services: input.services,
    });
    if (rates.ok && rates.options) {
      jneRates = new Map(
        rates.options.map((rate) => [rate.service.toUpperCase(), { cost: rate.cost, eta: rate.eta }]),
      );
    }
  }

  const options = Object.entries(COURIER_SERVICES)
    .filter(([name]) => input.enabled[ENABLED_KEY[name]] !== false)
    .flatMap(([name, services]) =>
      services.map((s) => {
        if (name === "JNE" && jneRates) {
          const official = jneRates.get(s.service.toUpperCase());
          if (official) {
            return { courier: name, service: s.service, eta: official.eta || s.eta, cost: official.cost };
          }
        }
        return {
          courier: name,
          service: s.service,
          eta: s.eta,
          cost: computeShipping(name, s.service, input.weightGram, input.postalCode, input.city),
        };
      }),
    );

  return { options, source: jneRates ? "jne-aggregator" : "weight-fallback" };
}

/** Ongkir yang sah untuk pasangan ekspedisi/layanan terpilih; null bila tidak ada. */
export function shippingCostOf(
  options: ShippingOption[],
  courier: string,
  service: string,
): number | null {
  const match = options.find(
    (option) => option.courier === courier && option.service === service,
  );
  return match ? match.cost : null;
}
