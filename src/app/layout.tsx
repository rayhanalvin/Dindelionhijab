import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import { SessionProvider } from "@/lib/session";
import { BagProvider } from "@/lib/bag";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ?? "https://dindelionhijab.example",
  ),
  title: {
    default: "Dindelionhijab",
    template: "%s | Dindelionhijab",
  },
  description:
    "Pashmina Viscose Modal untuk harimu. Koleksi The Romantic Edit sudah tersedia di Dindelionhijab.",
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
  openGraph: {
    title: "Dindelionhijab",
    description:
      "Pashmina Viscose Modal untuk harimu. Koleksi The Romantic Edit sudah tersedia.",
    type: "website",
    images: ["/logo.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" data-scroll-behavior="smooth" className={`${cormorant.variable} ${dmSans.variable}`}>
      <body>
        <SessionProvider>
          <BagProvider>{children}</BagProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
