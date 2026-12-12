import type { MetadataRoute } from "next";
import { appBaseUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  const base = appBaseUrl();
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/login", "/daftar", "/akun", "/bag", "/checkout", "/payment", "/admin", "/api"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
