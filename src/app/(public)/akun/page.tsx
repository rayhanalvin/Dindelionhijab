import Link from "next/link";
import { User, Package, Heart, MapPin, Star, Ticket, RotateCcw, Wallet } from "lucide-react";
import { getCurrentUser } from "@/lib/current-user";

export const dynamic = "force-dynamic";

const items = [
  { href: "/akun/profil", label: "My Profile", icon: User, note: "Nama, WhatsApp, dan password" },
  { href: "/akun/pesanan", label: "My Orders", icon: Package, note: "Daftar pesananmu" },
  { href: "/akun/pembayaran", label: "Pembayaran", icon: Wallet, note: "Tagihan dan riwayat pembayaran" },
  { href: "/akun/wishlist", label: "Wishlist", icon: Heart, note: "Produk favoritmu" },
  { href: "/akun/alamat", label: "My Addresses", icon: MapPin, note: "Alamat pengiriman" },
  { href: "/akun/ulasan", label: "My Reviews", icon: Star, note: "Ulasan yang kamu tulis" },
  { href: "/akun/voucher", label: "My Vouchers", icon: Ticket, note: "Voucher yang berlaku" },
  { href: "/akun/return-refund", label: "Return & Refund", icon: RotateCcw, note: "Retur dan refund" },
];

export default async function AkunPage() {
  const user = await getCurrentUser();
  return (
    <div>
      <div className="card p-6">
        <h2 className="text-2xl">Hi, {user?.username}!</h2>
        <p className="mt-1 text-sm text-cocoa-600">
          Kelola profil, pesanan, dan pengaturan akunmu di sini.
        </p>
      </div>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link href={item.href} className="card flex items-start gap-3 p-5 transition-colors hover:border-plum-600">
                <Icon aria-hidden="true" size={20} className="mt-0.5 text-plum-600" />
                <span>
                  <span className="block font-medium text-cocoa-800">{item.label}</span>
                  <span className="block text-xs text-cocoa-500">{item.note}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
