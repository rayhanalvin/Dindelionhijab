import { Instagram, Mail, Music2, MessageCircle } from "lucide-react";
import { whatsappLink, mailtoLink, type Contacts } from "@/lib/contacts";

/**
 * Ikon media sosial dan kontak resmi yang dapat diklik (Bab 6 bagian AB).
 * Dipakai pada footer, Home, Customer Care, dan Tentang Kami agar konsisten.
 * Email memakai mailto dan WhatsApp memakai wa.me.
 */
export function SocialLinks({
  contacts,
  size = 20,
  variant = "plain",
  className,
}: {
  contacts: Contacts;
  size?: number;
  variant?: "plain" | "button";
  className?: string;
}) {
  const base =
    variant === "button"
      ? "flex h-10 w-10 items-center justify-center rounded-full bg-plum-50 text-plum-700 transition-colors hover:bg-plum-200"
      : "rounded-[8px] p-2 text-cocoa-600 transition-colors hover:bg-plum-100";

  const items = [
    { href: whatsappLink(contacts.whatsapp), label: "WhatsApp", Icon: MessageCircle, external: true },
    { href: mailtoLink(contacts.email), label: `Email ${contacts.email}`, Icon: Mail, external: false },
    { href: contacts.instagram, label: "Instagram @dindelionhijab", Icon: Instagram, external: true },
    { href: contacts.tiktok, label: "TikTok @dindelionhijab", Icon: Music2, external: true },
  ];

  return (
    <div className={`flex flex-wrap gap-3 ${className ?? ""}`}>
      {items.map(({ href, label, Icon, external }) => (
        <a
          key={label}
          href={href}
          aria-label={label}
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className={base}
        >
          <Icon aria-hidden="true" size={size} />
        </a>
      ))}
    </div>
  );
}
