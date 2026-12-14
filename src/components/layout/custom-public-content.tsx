"use client";

import { usePathname } from "next/navigation";
import { EditorialSection } from "@/components/ui/editorial-section";
import { Section } from "@/components/ui/section";

export interface CustomPublicBlock {
  key: string;
  title: string;
  body: string;
  imageUrl: string;
  layout: string;
}

const routes: Record<string, (pathname: string) => boolean> = {
  home: (pathname) => pathname === "/",
  "tentang-kami": (pathname) => pathname === "/tentang-kami",
  explore: (pathname) => pathname === "/explore",
  "produk-detail": (pathname) => pathname.startsWith("/explore/produk/"),
  collections: (pathname) => pathname.startsWith("/explore/collections"),
  "style-guide": (pathname) => pathname === "/explore/style-guide",
  "customer-care": (pathname) => pathname === "/customer-care",
  bag: (pathname) => pathname === "/bag",
  checkout: (pathname) => pathname === "/checkout",
  payment: (pathname) => pathname.startsWith("/payment"),
  akun: (pathname) => pathname.startsWith("/akun"),
  "track-order": (pathname) => pathname.startsWith("/track-order"),
  daftar: (pathname) => pathname === "/daftar",
  login: (pathname) => pathname === "/login",
  "lupa-password": (pathname) => pathname === "/lupa-password",
  "reset-password": (pathname) => pathname === "/reset-password",
  "lengkapi-username": (pathname) => pathname === "/lengkapi-username",
  "verifikasi-email": (pathname) => pathname === "/verifikasi-email",
};

export function CustomPublicContent({ blocks }: { blocks: CustomPublicBlock[] }) {
  const pathname = usePathname();
  const matching = blocks.filter((block) => {
    const target = block.key.split(":")[1];
    return target ? routes[target]?.(pathname) ?? false : false;
  });

  if (matching.length === 0) return null;

  return matching.map((block, index) => (
    <Section key={block.key} tint={index % 2 === 0 ? "white" : "blush"}>
      <EditorialSection
        imageUrl={block.imageUrl}
        imageAlt={block.title}
        imageLabel="Foto konten"
        ratio="wide"
        layout={block.layout}
        index={index}
        eyebrow="Konten Pilihan"
        title={block.title}
        body={block.body}
      />
    </Section>
  ));
}
