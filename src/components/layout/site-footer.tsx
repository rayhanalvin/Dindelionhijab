import Link from "next/link";
import Image from "next/image";
import { Instagram, Mail, Music2 } from "lucide-react";

export function SiteFooter({
  contacts,
}: {
  contacts: { whatsapp: string; email: string; instagram: string; tiktok: string };
}) {
  return (
    <footer className="border-t border-plum-100 bg-plum-50">
      <div className="wrap grid gap-10 py-14 md:grid-cols-4">
        <div>
          <Link href="/" className="flex items-center gap-2 font-heading text-xl text-cocoa-800" aria-label="dindelionhijab">
            <Image src="/logo.png" alt="dindelionhijab" width={32} height={32} className="h-8 w-8 rounded-full object-cover" />
            <span>dindelionhijab</span>
          </Link>
          <p className="mt-3 max-w-xs text-sm text-cocoa-600">
            Pashmina Viscose Modal untuk harimu. Koleksi The Romantic Edit sudah
            tersedia.
          </p>
          <div className="mt-4 flex gap-3">
            <a
              href={contacts.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram @dindelionhijab"
              className="rounded-[8px] p-2 text-cocoa-600 transition-colors hover:bg-plum-100"
            >
              <Instagram aria-hidden="true" size={20} />
            </a>
            <a
              href={contacts.tiktok}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok @dindelionhijab"
              className="rounded-[8px] p-2 text-cocoa-600 transition-colors hover:bg-plum-100"
            >
              <Music2 aria-hidden="true" size={20} />
            </a>
            <a
              href={`mailto:${contacts.email}`}
              aria-label={`Email ${contacts.email}`}
              className="rounded-[8px] p-2 text-cocoa-600 transition-colors hover:bg-plum-100"
            >
              <Mail aria-hidden="true" size={20} />
            </a>
          </div>
        </div>

        <div>
          <h3 className="text-base">Jelajahi</h3>
          <ul className="mt-3 space-y-2 text-sm text-cocoa-600">
            <li><Link href="/explore" className="transition-colors hover:text-plum-700">Explore</Link></li>
            <li><Link href="/explore/collections" className="transition-colors hover:text-plum-700">Collections</Link></li>
            <li><Link href="/explore/style-guide" className="transition-colors hover:text-plum-700">Style Guide</Link></li>
            <li><Link href="/explore/produk" className="transition-colors hover:text-plum-700">Detail Produk</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-base">Bantuan</h3>
          <ul className="mt-3 space-y-2 text-sm text-cocoa-600">
            <li><Link href="/customer-care" className="transition-colors hover:text-plum-700">Customer Care</Link></li>
            <li><Link href="/track-order" className="transition-colors hover:text-plum-700">Track Order</Link></li>
            <li><Link href="/akun/return-refund" className="transition-colors hover:text-plum-700">Return & Refund</Link></li>
            <li><Link href="/tentang-kami" className="transition-colors hover:text-plum-700">Tentang Kami</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-base">Kontak</h3>
          <ul className="mt-3 space-y-2 text-sm text-cocoa-600">
            <li>WhatsApp {contacts.whatsapp}</li>
            <li>{contacts.email}</li>
            <li>Instagram dan TikTok @dindelionhijab</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-plum-100 py-5">
        <p className="wrap text-xs text-cocoa-500">
          dindelionhijab. Semua harga dalam Rupiah. Hak cipta {new Date().getFullYear()}.
        </p>
      </div>
    </footer>
  );
}