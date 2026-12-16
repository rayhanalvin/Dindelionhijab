"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Menu, ShoppingBag, User, X, Package, ChevronDown, Layers, Sparkles, ListTree } from "lucide-react";
import { useSession } from "@/lib/session";
import { useBag } from "@/lib/bag";
import { AccountMenu } from "@/components/layout/account-menu";
import { NotificationBell } from "@/components/layout/notification-bell";
import { ChatWidget } from "@/components/layout/chat-widget";
import { showToast } from "@/components/ui/toast";

/** Submenu Produk Kami (Bab 6 bagian H): Detail Produk, Style Guide, Collections. */
const produkSubmenu = [
  { href: "/explore", label: "Product Details", icon: Layers },
  { href: "/explore/style-guide", label: "Style Guide", icon: Sparkles },
  { href: "/explore/collections", label: "Collections", icon: ListTree },
];

const publicNav = [
  { href: "/", label: "Home" },
  { href: "/tentang-kami", label: "Tentang Kami" },
  { href: "/explore", label: "Produk Kami", hasMenu: true },
  { href: "/customer-care", label: "Customer Care" },
];

/** Tentukan apakah sebuah tautan navigasi aktif dari pathname sekarang. */
function isActive(href: string, pathname: string): boolean {
  if (href === "/") return pathname === "/";
  if (href === "/akun") return pathname === "/akun" || pathname.startsWith("/akun/");
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AnnouncementBar({ text }: { text: string }) {
  // Teks maksimal 120 karakter; bila kosong, bar tidak ditampilkan (Bab 6 bagian A).
  const value = text.trim().slice(0, 120);
  if (!value) return null;
  return (
    <div className="bg-plum-600 px-4 py-2 text-center text-xs tracking-wide text-cream">
      {value}
    </div>
  );
}

export function SiteHeader({ announcement = "" }: { announcement?: string }) {
  const { user, logout } = useSession();
  const { count: bagCount } = useBag();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [produkOpen, setProdukOpen] = useState(false);
  const [produkMobileOpen, setProdukMobileOpen] = useState(false);
  const pathname = usePathname();
  const [lastPath, setLastPath] = useState(pathname);
  const produkRef = useRef<HTMLDivElement>(null);

  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
    setProdukOpen(false);
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!produkOpen) return;
    const onClick = (event: MouseEvent) => {
      if (produkRef.current && !produkRef.current.contains(event.target as Node)) {
        setProdukOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setProdukOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [produkOpen]);

  return (
    <>
      <AnnouncementBar text={announcement} />
      <header className="sticky top-0 z-30 border-b border-plum-100 bg-cream/95 backdrop-blur">
        <div className="wrap flex h-16 items-center justify-between gap-2 sm:gap-4">
          <Link
            href="/"
            className="flex min-w-0 shrink items-center gap-2 font-heading text-lg tracking-wide text-cocoa-800 sm:text-xl"
            aria-label="dindelionhijab"
          >
            <Image
              src="/logo.png"
              alt="dindelionhijab"
              width={36}
              height={36}
              className="h-9 w-9 shrink-0 rounded-full object-cover"
              priority
            />
            {/* Di layar kecil, nama brand disembunyikan agar ikon tidak bertumpuk. */}
            <span className="hidden truncate sm:inline">dindelionhijab</span>
          </Link>

          <nav aria-label="Navigasi utama" className="hidden items-center gap-7 lg:flex">
            {publicNav.map((item) => {
              const active = isActive(item.href, pathname);
              if (item.hasMenu) {
                return (
                  <div key={item.href} className="relative" ref={produkRef}>
                    <button
                      type="button"
                      onClick={() => setProdukOpen((v) => !v)}
                      aria-haspopup="menu"
                      aria-expanded={produkOpen}
                      className={`flex items-center gap-1 text-sm transition-colors ${
                        active || produkOpen ? "text-plum-700" : "text-cocoa-600 hover:text-plum-700"
                      }`}
                    >
                      {item.label}
                      <ChevronDown
                        aria-hidden="true"
                        size={14}
                        className={`transition-transform ${produkOpen ? "rotate-180" : ""}`}
                      />
                    </button>
                    {produkOpen ? (
                      <div
                        role="menu"
                        aria-label="Menu Produk Kami"
                        className="card absolute left-0 z-40 mt-2 w-56 p-1.5 shadow-[0_8px_24px_rgba(89,64,57,0.12)]"
                      >
                        {produkSubmenu.map((sub) => {
                          const subActive = isActive(sub.href, pathname);
                          const Icon = sub.icon;
                          return (
                            <Link
                              key={sub.href}
                              href={sub.href}
                              role="menuitem"
                              aria-current={subActive ? "page" : undefined}
                              onClick={() => setProdukOpen(false)}
                              className={`flex items-center gap-2 rounded-[8px] px-3 py-2 text-sm transition-colors ${
                                subActive
                                  ? "bg-plum-200/60 font-medium text-plum-800"
                                  : "text-cocoa-700 hover:bg-plum-50"
                              }`}
                            >
                              <Icon aria-hidden="true" size={16} className="shrink-0 text-plum-600" />
                              {sub.label}
                            </Link>
                          );
                        })}
                      </div>
                    ) : null}
                  </div>
                );
              }
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`text-sm transition-colors ${
                    active ? "text-plum-700 underline decoration-plum-600 decoration-2 underline-offset-[6px]" : "text-cocoa-600 hover:text-plum-700"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            {user ? (
              <>
                <Link
                  href="/track-order"
                  aria-label="Track Order"
                  className="hidden rounded-[8px] p-2 text-cocoa-600 transition-colors hover:bg-plum-50 sm:block"
                >
                  <Package aria-hidden="true" size={20} />
                </Link>
                <Link
                  href="/bag"
                  aria-label={`Shopping Bag, ${bagCount} item`}
                  className="relative rounded-[8px] p-2 text-cocoa-600 transition-colors hover:bg-plum-50"
                >
                  <ShoppingBag aria-hidden="true" size={20} />
                  {bagCount > 0 ? (
                    <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-plum-600 px-1 text-[10px] text-cream">
                      {bagCount}
                    </span>
                  ) : null}
                </Link>
                <NotificationBell />
                <ChatWidget />
                <AccountMenu settingsHref="/akun" />
              </>
            ) : (
              <>
                <Link href="/daftar" className="hidden text-sm text-cocoa-600 transition-colors hover:text-plum-700 sm:inline">
                  Daftar
                </Link>
                <Link href="/login" className="btn btn-primary hidden sm:inline-flex">
                  Masuk
                </Link>
              </>
            )}
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Buka menu"
              aria-expanded={open}
              className="rounded-[8px] p-2 text-cocoa-600 transition-colors hover:bg-plum-50 lg:hidden"
            >
              <Menu aria-hidden="true" size={20} />
            </button>
          </div>
        </div>
      </header>

      {open ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Tutup menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-cocoa-800/40"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Menu navigasi"
            className="absolute top-0 right-0 flex h-full w-72 flex-col gap-2 bg-cream p-6"
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="flex items-center gap-2 font-heading text-lg text-cocoa-800">
                <Image src="/logo.png" alt="dindelionhijab" width={32} height={32} className="h-8 w-8 rounded-full object-cover" />
                dindelionhijab
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup menu"
                className="rounded-[8px] p-1 transition-colors hover:bg-plum-50"
              >
                <X aria-hidden="true" size={20} />
              </button>
            </div>
            {publicNav.map((item) => {
              const active = isActive(item.href, pathname);
              if (item.hasMenu) {
                return (
                  <div key={item.href}>
                    <button
                      type="button"
                      onClick={() => setProdukMobileOpen((v) => !v)}
                      aria-expanded={produkMobileOpen}
                      className={`flex w-full items-center justify-between rounded-[8px] px-3 py-3 text-sm transition-colors ${
                        active ? "bg-plum-200/50 font-medium text-plum-800" : "hover:bg-plum-50"
                      }`}
                    >
                      {item.label}
                      <ChevronDown
                        aria-hidden="true"
                        size={16}
                        className={`transition-transform ${produkMobileOpen ? "rotate-180" : ""}`}
                      />
                    </button>
                    {produkMobileOpen ? (
                      <div className="mt-1 ml-2 space-y-1 border-l border-plum-100 pl-2">
                        {produkSubmenu.map((sub) => {
                          const subActive = isActive(sub.href, pathname);
                          const Icon = sub.icon;
                          return (
                            <Link
                              key={sub.href}
                              href={sub.href}
                              aria-current={subActive ? "page" : undefined}
                              className={`flex items-center gap-2 rounded-[8px] px-3 py-2.5 text-sm transition-colors ${
                                subActive ? "bg-plum-200/50 font-medium text-plum-800" : "hover:bg-plum-50"
                              }`}
                            >
                              <Icon aria-hidden="true" size={16} className="shrink-0 text-plum-600" />
                              {sub.label}
                            </Link>
                          );
                        })}
                      </div>
                    ) : null}
                  </div>
                );
              }
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-[8px] px-3 py-3 text-sm transition-colors ${
                    active ? "bg-plum-200/50 font-medium text-plum-800" : "hover:bg-plum-50"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <hr className="hairline my-2 border-t" />
            {user ? (
              <>
                <Link href="/bag" aria-current={pathname === "/bag" ? "page" : undefined} className={`rounded-[8px] px-3 py-3 text-sm transition-colors ${pathname === "/bag" ? "bg-plum-200/50 font-medium text-plum-800" : "hover:bg-plum-50"}`}>
                  Shopping Bag
                </Link>
                <Link href="/track-order" aria-current={isActive("/track-order", pathname) ? "page" : undefined} className={`rounded-[8px] px-3 py-3 text-sm transition-colors ${isActive("/track-order", pathname) ? "bg-plum-200/50 font-medium text-plum-800" : "hover:bg-plum-50"}`}>
                  Track Order
                </Link>
                <Link href="/akun/pembayaran" aria-current={pathname === "/akun/pembayaran" ? "page" : undefined} className={`rounded-[8px] px-3 py-3 text-sm transition-colors ${pathname === "/akun/pembayaran" ? "bg-plum-200/50 font-medium text-plum-800" : "hover:bg-plum-50"}`}>
                  Pembayaran
                </Link>
                <Link href="/akun/chat" aria-current={pathname === "/akun/chat" ? "page" : undefined} className={`rounded-[8px] px-3 py-3 text-sm transition-colors ${pathname === "/akun/chat" ? "bg-plum-200/50 font-medium text-plum-800" : "hover:bg-plum-50"}`}>
                  Chat Admin
                </Link>
                <Link href="/akun" aria-current={pathname === "/akun" ? "page" : undefined} className={`rounded-[8px] px-3 py-3 text-sm transition-colors ${pathname === "/akun" ? "bg-plum-200/50 font-medium text-plum-800" : "hover:bg-plum-50"}`}>
                  Account Menu
                </Link>
                <Link href="/akun" className="rounded-[8px] px-3 py-3 text-sm transition-colors hover:bg-plum-50">
                  Pengaturan
                </Link>
                <button
                  type="button"
                  onClick={async () => {
                    setOpen(false);
                    await logout();
                    showToast("Kamu sudah keluar.");
                    router.push("/");
                    router.refresh();
                  }}
                  className="rounded-[8px] px-3 py-3 text-left text-sm text-[#a83b3b] transition-colors hover:bg-[#a83b3b]/5"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/daftar" className="rounded-[8px] px-3 py-3 text-sm transition-colors hover:bg-plum-50">
                  Daftar
                </Link>
                <Link href="/login" className="btn btn-primary mt-2">
                  Masuk
                </Link>
              </>
            )}
            <p className="mt-auto flex items-center gap-2 text-xs text-cocoa-500">
              <User aria-hidden="true" size={14} />
              {user ? `Hi, ${user.username}!` : "Belum masuk"}
            </p>
          </div>
        </div>
      ) : null}
    </>
  );
}
