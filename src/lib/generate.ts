import { randomBytes, randomInt } from "crypto";

/** Token acak untuk verifikasi email dan reset password. */
export function randomToken(bytes = 32): string {
  return randomBytes(bytes).toString("hex");
}

/** Nomor pesanan DH-YYYYMMDD-XXXXX dengan 5 karakter acak (huruf dan angka). */
export function generateOrderNumber(): string {
  const now = new Date();
  const date = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
    .format(now)
    .replace(/-/g, "");
  return `DH-${date}-${randomCode(5)}`;
}

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function randomCode(length: number): string {
  let out = "";
  for (let i = 0; i < length; i += 1) {
    out += ALPHABET[randomInt(0, ALPHABET.length)];
  }
  return out;
}

/** Kode warna acak dari palet brand untuk keperluan tampilan uji saja. */
export function randomBrandColor(): string {
  const palette = ["#EBCBD7", "#813A50", "#B78D9F", "#594039"];
  return palette[randomInt(0, palette.length)];
}
