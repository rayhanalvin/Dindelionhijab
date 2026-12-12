import Link from "next/link";
import Image from "next/image";
import { SocialLinks } from "@/components/ui/social-links";
import { whatsappLink, mailtoLink, type Contacts } from "@/lib/contacts";

export function SiteFooter({ contacts }: { contacts: Contacts }) {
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
          <SocialLinks contacts={contacts} className="mt-4" />
        </div>

        <div>
          <h3 className="text-base">Jelajahi</h3>
          <ul className="mt-3 space-y-2 text-sm text-cocoa-600">
            <li><Link href="/explore" className="transition-colors hover:text-plum-700">Produk Kami</Link></li>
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
            <li>
              <a href={whatsappLink(contacts.whatsapp)} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-plum-700">
                WhatsApp {contacts.whatsapp}
              </a>
            </li>
            <li>
              <a href={mailtoLink(contacts.email)} className="transition-colors hover:text-plum-700">
                {contacts.email}
              </a>
            </li>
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