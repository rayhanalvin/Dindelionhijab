"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Boxes,
  CreditCard,
  Factory,
  Users,
  Wallet,
  Megaphone,
  LayoutTemplate,
  FileBarChart,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  MessagesSquare,
} from "lucide-react";
import { AccountMenu } from "@/components/layout/account-menu";
import { NotificationBell, type AppNotification } from "@/components/layout/notification-bell";

const menu = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/payments", label: "Pembayaran", icon: CreditCard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/inventory", label: "Inventory", icon: Boxes },
  { href: "/admin/production", label: "Production & Suppliers", icon: Factory },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/chat", label: "Chat Pelanggan", icon: MessagesSquare },
  { href: "/admin/finance", label: "Finance", icon: Wallet },
  { href: "/admin/marketing", label: "Marketing", icon: Megaphone },
  { href: "/admin/content", label: "Website Content", icon: LayoutTemplate },
  { href: "/admin/reports", label: "Reports", icon: FileBarChart },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

function currentTitle(pathname: string): string {
  const found = menu
    .filter((m) => m.href !== "/admin")
    .find((m) => pathname.startsWith(m.href));
  if (found) return found.label;
  return "Dashboard";
}

/**
 * Layout admin: sidebar kiri untuk navigasi, topbar berisi judul fitur di kiri
 * serta lonceng notifikasi dan menu akun di kanan, sejajar horizontal dengan
 * konsep header pelanggan (Bab 7).
 */
export function AdminShell({
  children,
  notifications,
}: {
  children: React.ReactNode;
  notifications?: AppNotification[];
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setDrawer(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawer(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const nav = (onNavigate?: () => void) => (
    <nav aria-label="Navigasi admin" className="flex-1 space-y-1 overflow-y-auto p-2">
      {menu.map((item) => {
        const active =
          item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            title={collapsed ? item.label : undefined}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-[8px] px-3 py-2 text-sm transition-colors ${
              active ? "bg-plum-50 text-plum-700" : "text-cocoa-600 hover:bg-plum-50"
            }`}
          >
            <Icon aria-hidden="true" size={18} className="shrink-0" />
            {!collapsed ? <span>{item.label}</span> : null}
          </Link>
        );
      })}
    </nav>
  );

  const brand = (
    <Link href="/admin" aria-label="Dindelion Hijab Admin" className="flex items-center gap-2 overflow-hidden">
      <Image src="/logo.png" alt="dindelionhijab" width={36} height={36} className="h-9 w-9 shrink-0 rounded-full object-cover" />
      {!collapsed ? <span className="font-heading text-lg text-cocoa-800">dindelionhijab</span> : null}
    </Link>
  );

  return (
    <div className="flex min-h-screen bg-cream">
      {/* Sidebar desktop */}
      <aside
        className={`hidden shrink-0 border-r border-plum-100 bg-white transition-all duration-200 lg:flex lg:flex-col ${
          collapsed ? "w-[76px]" : "w-64"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-plum-100 px-3">
          {brand}
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
            aria-expanded={!collapsed}
            className="rounded-[8px] p-2 text-cocoa-600 transition-colors hover:bg-plum-50"
          >
            {collapsed ? <PanelLeftOpen aria-hidden="true" size={18} /> : <PanelLeftClose aria-hidden="true" size={18} />}
          </button>
        </div>
        {nav()}
      </aside>

      {/* Drawer mobile */}
      {drawer ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button type="button" aria-label="Tutup menu" onClick={() => setDrawer(false)} className="absolute inset-0 bg-cocoa-800/40" />
          <div className="absolute top-0 left-0 flex h-full w-72 flex-col bg-white">
            <div className="flex h-16 items-center justify-between border-b border-plum-100 px-4">
              <Link href="/admin" aria-label="Dindelion Hijab Admin" className="flex items-center gap-2">
                <Image src="/logo.png" alt="dindelionhijab" width={36} height={36} className="h-9 w-9 rounded-full object-cover" />
                <span className="font-heading text-lg text-cocoa-800">dindelionhijab</span>
              </Link>
              <button type="button" onClick={() => setDrawer(false)} aria-label="Tutup menu" className="rounded-[8px] p-1 transition-colors hover:bg-plum-50">
                <X aria-hidden="true" size={20} />
              </button>
            </div>
            {nav(() => setDrawer(false))}
          </div>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar: judul fitur di kiri, lonceng + akun di kanan (Bab 7) */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-plum-100 bg-cream/95 px-4 backdrop-blur md:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setDrawer(true)}
              aria-label="Buka menu"
              aria-expanded={drawer}
              className="rounded-[8px] p-2 text-cocoa-600 transition-colors hover:bg-plum-50 lg:hidden"
            >
              <Menu aria-hidden="true" size={20} />
            </button>
            <h1 className="truncate font-heading text-xl text-cocoa-800 md:text-2xl">{currentTitle(pathname)}</h1>
          </div>
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <NotificationBell notifications={notifications ?? []} />
            <AccountMenu settingsHref="/admin/settings" />
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
