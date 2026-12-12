"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Menu, ShoppingBag, User, X, Search, Package } from "lucide-react";
import { useSession } from "@/lib/session";
import { useBag } from "@/lib/bag";
import { AccountMenu } from "@/components/layout/account-menu";
import { NotificationBell } from "@/components/layout/notification-bell";
import { ChatWidget } from "@/components/layout/chat-widget";
import { showToast } from "@/components/ui/toast";

const publicNav = [
  { href: "/", label: "Home" },
  { href: "/tentang-kami", label: "Tentang Kami" },
  { href: "/explore", label: "Explore" },
  { href: "/customer-care", label: "Customer Care" },
];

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
  const pathname = usePathname();
  const [lastPath, setLastPath] = useState(pathname);

  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <AnnouncementBar text={announcement} />
      <header className="sticky top-0 z-30 border-b border-plum-100 bg-cream/95 backdrop-blur">
        <div className="wrap flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 font-heading text-xl tracking-wide text-cocoa-800" aria-label="dindelionhijab">
            <Image src="/logo.png" alt="dindelionhijab" width={36} height={36} className="h-9 w-9 rounded-full object-cover" priority />
            <span>dindelionhijab</span>
          </Link>

          <nav aria-label="Navigasi utama" className="hidden items-center gap-7 lg:flex">
            {publicNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`link-underline text-sm ${
                  pathname === item.href ? "text-plum-700" : "text-cocoa-600"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/explore"
              aria-label="Cari produk"
              className="hidden rounded-[8px] p-2 text-cocoa-600 transition-colors hover:bg-plum-50 sm:block"
            >
              <Search aria-hidden="true" size={20} />
            </Link>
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
            {publicNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-[8px] px-3 py-3 text-sm transition-colors hover:bg-plum-50"
              >
                {item.label}
              </Link>
            ))}
            <hr className="hairline my-2 border-t" />
            {user ? (
              <>
                <Link href="/bag" className="rounded-[8px] px-3 py-3 text-sm transition-colors hover:bg-plum-50">
                  Shopping Bag
                </Link>
                <Link href="/track-order" className="rounded-[8px] px-3 py-3 text-sm transition-colors hover:bg-plum-50">
                  Track Order
                </Link>
                <Link href="/akun/chat" className="rounded-[8px] px-3 py-3 text-sm transition-colors hover:bg-plum-50">
                  Chat Admin
                </Link>
                <Link href="/akun" className="rounded-[8px] px-3 py-3 text-sm transition-colors hover:bg-plum-50">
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
