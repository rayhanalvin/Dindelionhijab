const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const dateLong = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

const dateTime = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

const dateShort = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

export function formatRupiah(value: number): string {
  return rupiah.format(value);
}

export function formatDateLong(iso: string): string {
  return dateLong.format(new Date(iso));
}

export function formatDateTime(iso: string): string {
  return dateTime.format(new Date(iso));
}

export function formatDateShort(iso: string): string {
  return dateShort.format(new Date(iso));
}

export function daysFromNowIso(days: number): string {
  return new Date(Date.now() + days * 86400000).toISOString();
}

export function stockAvailable(stokSiap: number, reserved: number): number {
  return Math.max(0, stokSiap - reserved);
}

export function effectivePrice(price: number, promoPrice?: number): number {
  return promoPrice && promoPrice > 0 && promoPrice < price ? promoPrice : price;
}

export function discountPercent(price: number, promoPrice?: number): number | null {
  if (!promoPrice || promoPrice >= price) return null;
  return Math.round(((price - promoPrice) / price) * 100);
}
