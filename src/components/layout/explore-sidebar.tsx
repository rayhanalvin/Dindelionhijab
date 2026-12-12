"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Layers, Sparkles, ListTree } from "lucide-react";

const items = [
  { href: "/explore", label: "Product Details", icon: Layers },
  { href: "/explore/style-guide", label: "Style Guide", icon: Sparkles },
  { href: "/explore/collections", label: "Collections", icon: ListTree },
];

export function ExploreSidebar() {
  const pathname = usePathname();
  return (
    <aside aria-label="Menu Explore" className="lg:sticky lg:top-24 lg:h-fit">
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
              className={`flex shrink-0 items-center gap-2 rounded-[8px] border px-3 py-2 text-sm transition-all duration-200 lg:w-full ${
                active
                  ? "border-plum-600 bg-plum-50 text-plum-700"
                  : "border-transparent text-cocoa-600 hover:border-plum-200 hover:bg-plum-50"
              }`}
            >
              <Icon aria-hidden="true" size={16} />
              {item.label}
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
