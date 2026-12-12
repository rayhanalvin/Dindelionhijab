"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { User, Package, Heart, MapPin, Star, Ticket, RotateCcw, LayoutGrid, MessageCircle, Wallet } from "lucide-react";

const menu = [
  { href: "/akun", label: "Ringkasan", icon: LayoutGrid },
  { href: "/akun/profil", label: "My Profile", icon: User },
  { href: "/akun/chat", label: "Chat Admin", icon: MessageCircle },
  { href: "/akun/pesanan", label: "My Orders", icon: Package },
  { href: "/akun/pembayaran", label: "Pembayaran", icon: Wallet },
  { href: "/akun/wishlist", label: "Wishlist", icon: Heart },
  { href: "/akun/alamat", label: "My Addresses", icon: MapPin },
  { href: "/akun/ulasan", label: "My Reviews", icon: Star },
  { href: "/akun/voucher", label: "My Vouchers", icon: Ticket },
  { href: "/akun/return-refund", label: "Return & Refund", icon: RotateCcw },
];

/**
 * Navigasi Pengaturan pelanggan: menu rata kiri dengan ikon, teks, ukuran,
 * jarak, dan alignment seragam agar rapi dan konsisten (Bab 5, Bab 7).
 */
export function AccountNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Menu pengaturan akun" className="lg:sticky lg:top-24 lg:h-fit">
      <ul className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0">
        {menu.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <li key={item.href} className="shrink-0 lg:w-full">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-[8px] border px-3 py-2.5 text-sm whitespace-nowrap transition-colors ${
                  active
                    ? "border-plum-600 bg-plum-50 font-medium text-plum-700"
                    : "border-transparent text-cocoa-600 hover:bg-plum-50"
                }`}
              >
                <Icon aria-hidden="true" size={18} className="shrink-0" />
                <span className="text-left">{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
