"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Layers, Sparkles, ListTree } from "lucide-react";

const items = [
  { href: "/explore", label: "Product Details", icon: Layers },
  { href: "/explore/style-guide", label: "Style Guide", icon: Sparkles },
  { href: "/explore/collections", label: "Collections", icon: ListTree },
];

/**
 * Sidebar Produk Kami (Bab 7). Menampilkan submenu Product Details, Style Guide,
 * dan Collections dengan indikator panah, indikator aktif, dan animasi halus.
 * Responsif: strip gulir horizontal di ponsel dan tablet, kolom tetap di desktop.
 */
export function ExploreSidebar() {
  const pathname = usePathname();
  return (
    <aside aria-label="Menu Produk Kami" className="lg:sticky lg:top-24 lg:h-fit">
      <p className="mb-2 hidden px-1 text-xs font-medium tracking-wide text-cocoa-500 uppercase lg:block">
        Produk Kami
      </p>
      <div className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
        {items.map((item) => {
          const active =
            pathname === item.href ||
            (item.href === "/explore" &&
              pathname.startsWith("/explore/produk")) ||
            (item.href === "/explore/collections" &&
              pathname.startsWith("/explore/collections"));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`group flex shrink-0 items-center gap-2 rounded-[8px] border px-3 py-2 text-sm transition-all duration-300 ease-out lg:w-full ${
                active
                  ? "border-plum-600 bg-plum-200/50 text-plum-800"
                  : "border-transparent text-cocoa-600 hover:translate-x-0.5 hover:border-plum-200 hover:bg-plum-50"
              }`}
            >
              <Icon
                aria-hidden="true"
                size={16}
                className={`transition-colors ${active ? "text-plum-700" : "text-cocoa-500 group-hover:text-plum-600"}`}
              />
              <span className="font-medium">{item.label}</span>
              <ChevronRight
                aria-hidden="true"
                size={14}
                className={`ml-auto transition-all duration-300 ${
                  active
                    ? "translate-x-0 text-plum-700 opacity-100"
                    : "-translate-x-1 text-cocoa-400 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                }`}
              />
            </Link>
          );
        })}
      </div>
    </aside>
  );
}

export function ExploreShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="wrap grid gap-8 py-10 lg:grid-cols-[220px_1fr]">
      <ExploreSidebar />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
