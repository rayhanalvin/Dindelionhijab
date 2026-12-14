import Link from "next/link";
import Image from "next/image";
import { SocialLinks } from "@/components/ui/social-links";
import { whatsappLink, mailtoLink, type Contacts } from "@/lib/contacts";

export function SiteFooter({ contacts }: { contacts: Contacts }) {
  return (
    <footer className="border-t border-plum-100 bg-plum-50">
      <div className="wrap grid gap-10 py-12 md:grid-cols-[1.5fr_1fr] md:items-start">
        <div>
          <Link href="/" className="flex items-center gap-2 font-heading text-xl text-cocoa-800" aria-label="dindelionhijab">
            <Image src="/logo.png" alt="dindelionhijab" width={32} height={32} className="h-8 w-8 rounded-full object-cover" />
            <span>dindelionhijab</span>
          </Link>
          <p className="mt-3 max-w-md text-sm text-cocoa-600">
            Pashmina Viscose Modal dengan warna lembut, jahitan rapi, dan nuansa
            Modern Romantic untuk harimu.
          </p>
          <SocialLinks contacts={contacts} className="mt-4" />
        </div>

        <div className="md:text-right">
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