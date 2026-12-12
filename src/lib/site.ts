const FALLBACK_APP_URL = "https://dindelionhijab.example";

/**
 * URL dasar aplikasi untuk metadata, tautan email, sitemap, dan robots.
 * `NEXT_PUBLIC_APP_URL` kosong atau salah bentuk tidak boleh membuat halaman
 * gagal: `new URL("")` melempar "Invalid URL". Karena itu nilai diambil dari
 * variabel lingkungan (termasuk URL bawaan Vercel untuk produksi),
 * divalidasi, lalu jatuh ke domain bawaan bila tidak ada yang sah.
 */
export function appBaseUrl(): string {
  const candidates = [
    process.env.NEXT_PUBLIC_APP_URL,
    process.env.AUTH_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_URL,
  ];
  for (const candidate of candidates) {
    const value = candidate?.trim();
    if (!value) continue;
    // VERCEL_URL/VERCEL_PROJECT_PRODUCTION_URL tidak menyertakan skema.
    const withScheme = /^https?:\/\//i.test(value) ? value : `https://${value}`;
    try {
      const url = new URL(withScheme);
      // Di produksi, localhost bukan domain publik yang sah.
      const isLocalhost =
        url.hostname === "localhost" ||
        url.hostname === "127.0.0.1" ||
        url.hostname === "0.0.0.0";
      if (isLocalhost && process.env.NODE_ENV === "production") continue;
      return url.origin;
    } catch {
      // Coba kandidat berikutnya.
    }
  }
  console.warn(
    "[site] NEXT_PUBLIC_APP_URL belum diisi atau tidak sah. Memakai domain bawaan untuk metadata dan sitemap.",
  );
  return FALLBACK_APP_URL;
}
