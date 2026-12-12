"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  CreditCard,
  Users,
  Wallet,
  Megaphone,
  LayoutTemplate,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  MessagesSquare,
  ChevronDown,
  Boxes,
  Tags,
  Palette,
  ArrowLeftRight,
  Coins,
  History,
  TrendingUp,
  TrendingDown,
  Receipt,
  Calculator,
  Scale,
  Waves,
  Target,
  PieChart,
  BarChart3,
  UserCheck,
  Share2,
  Gauge,
} from "lucide-react";
import { AccountMenu } from "@/components/layout/account-menu";
import { NotificationBell, type AppNotification } from "@/components/layout/notification-bell";

interface MenuChild {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
}
interface MenuItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  children?: MenuChild[];
}

/**
 * Menu admin. Inventory dan Production & Suppliers tidak lagi menjadi menu
 * utama: fungsi persediaan dipindah ke Products, dan fungsi laporan dipindah
 * ke Finance (Bab 5, Bab 7).
 */
const menu: MenuItem[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/payments", label: "Pembayaran", icon: CreditCard },
  {
    href: "/admin/products",
    label: "Products",
    icon: Package,
    children: [
      { href: "/admin/products", label: "Daftar Produk", icon: Package },
      { href: "/admin/products/kategori", label: "Kategori & Koleksi", icon: Tags },
      { href: "/admin/products/varian", label: "Varian Warna", icon: Palette },
      { href: "/admin/products/persediaan", label: "Persediaan Barang", icon: Boxes },
      { href: "/admin/products/stok", label: "Stok Masuk & Keluar", icon: ArrowLeftRight },
      { href: "/admin/products/modal", label: "Modal Persediaan Awal", icon: Coins },
      { href: "/admin/products/riwayat", label: "Riwayat Persediaan", icon: History },
    ],
  },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/chat", label: "Chat Pelanggan", icon: MessagesSquare },
  {
    href: "/admin/finance",
    label: "Finance",
    icon: Wallet,
    children: [
      { href: "/admin/finance", label: "Ringkasan Keuangan", icon: Wallet },
      { href: "/admin/finance/modal", label: "Modal Usaha", icon: Coins },
      { href: "/admin/finance/pemasukan", label: "Pemasukan", icon: TrendingUp },
      { href: "/admin/finance/pengeluaran", label: "Pengeluaran", icon: TrendingDown },
      { href: "/admin/finance/pembayaran", label: "Transaksi Pembayaran", icon: Receipt },
      { href: "/admin/finance/hpp", label: "HPP Calculator", icon: Calculator },
      { href: "/admin/finance/pricing", label: "Pricing Calculator", icon: Tags },
      { href: "/admin/finance/laba-rugi", label: "Laba Rugi", icon: Scale },
      { href: "/admin/finance/cash-flow", label: "Cash Flow", icon: Waves },
      { href: "/admin/finance/breakeven", label: "Break Even Point", icon: Target },
      { href: "/admin/finance/alokasi", label: "Profit Allocation", icon: PieChart },
      { href: "/admin/finance/laporan/penjualan", label: "Laporan Penjualan", icon: BarChart3 },
      { href: "/admin/finance/laporan/persediaan", label: "Laporan Produk & Persediaan", icon: Boxes },
      { href: "/admin/finance/laporan/pelanggan", label: "Laporan Pelanggan", icon: UserCheck },
      { href: "/admin/finance/laporan/marketing", label: "Laporan Marketing", icon: Share2 },
      { href: "/admin/finance/laporan/kpi", label: "Laporan KPI", icon: Gauge },
    ],
  },
  { href: "/admin/marketing", label: "Marketing", icon: Megaphone },
  { href: "/admin/content", label: "Website Content", icon: LayoutTemplate },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

function currentTitle(pathname: string): string {
  // Cari anak paling spesifik yang cocok, lalu menu induknya.
  const all: MenuItem[] = menu.flatMap((m) =>
    m.children ? [m, ...m.children.map((c) => ({ ...c }))] : [m],
  );
  const found = all
    .filter((m) => m.href !== "/admin")
    .filter((m) => pathname === m.href || pathname.startsWith(`${m.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0];
  return found?.label ?? "Dashboard";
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

  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const nav = (onNavigate?: () => void) => (
    <nav aria-label="Navigasi admin" className="flex-1 space-y-1 overflow-y-auto p-2">
      {menu.map((item) => {
        const Icon = item.icon;
        const exact = item.href === "/admin";
        const parentActive = exact
          ? pathname === "/admin"
          : pathname === item.href || pathname.startsWith(`${item.href}/`);
        const hasChildren = Boolean(item.children?.length);
        // Submenu aktif pada menu induk (Bab 7). Menu dikelompokkan otomatis.
        const isOpen = expanded[item.href] ?? false;
        const showChildren = hasChildren && !collapsed && isOpen;

        return (
          <div key={item.href}>
            <div className="flex items-center">
              <Link
                href={item.href}
                onClick={onNavigate}
                title={collapsed ? item.label : undefined}
                aria-current={parentActive ? "page" : undefined}
                className={`flex flex-1 items-center gap-3 rounded-[8px] px-3 py-2 text-sm transition-colors ${
                  parentActive
                    ? "bg-plum-200/60 font-medium text-plum-800"
                    : "text-cocoa-600 hover:bg-plum-50"
                }`}
              >
                <Icon aria-hidden="true" size={18} className="shrink-0" />
                {!collapsed ? <span className="truncate">{item.label}</span> : null}
              </Link>
              {hasChildren && !collapsed ? (
                <button
                  type="button"
                  onClick={() => setExpanded((prev) => ({ ...prev, [item.href]: !isOpen }))}
                  aria-label={`${isOpen ? "Tutup" : "Buka"} submenu ${item.label}`}
                  aria-expanded={isOpen}
                  className="rounded-[8px] p-1.5 text-cocoa-500 transition-colors hover:bg-plum-50"
                >
                  <ChevronDown
                    aria-hidden="true"
                    size={16}
                    className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>
              ) : null}
            </div>
            {showChildren ? (
              <ul className="mt-1 mb-1 ml-4 space-y-0.5 border-l border-plum-100 pl-2">
                {item.children?.map((child) => {
                  const childActive = pathname === child.href;
                  const ChildIcon = child.icon;
                  return (
                    <li key={child.href}>
                      <Link
                        href={child.href}
                        onClick={onNavigate}
                        aria-current={childActive ? "page" : undefined}
                        className={`flex items-center gap-2 rounded-[8px] px-3 py-1.5 text-xs transition-colors ${
                          childActive
                            ? "bg-plum-200/60 font-medium text-plum-800"
                            : "text-cocoa-500 hover:bg-plum-50"
                        }`}
                      >
                        <ChildIcon aria-hidden="true" size={14} className="shrink-0" />
                        <span className="truncate">{child.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </div>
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
