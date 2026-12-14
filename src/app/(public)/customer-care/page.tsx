import type { Metadata } from "next";
import { MessageCircle, Mail } from "lucide-react";
import { Section, SectionHeading } from "@/components/ui/section";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { SocialLinks } from "@/components/ui/social-links";
import { loadContent, loadStoreSetting } from "@/lib/data";
import { resolveContacts, whatsappLink } from "@/lib/contacts";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Customer Care",
  description:
    "Hubungi Dindelion Hijab lewat WhatsApp atau email. Baca FAQ, panduan pembelian, pembayaran, pengiriman, retur, privasi, dan terms.",
};

export default async function CustomerCarePage() {
  const [content, store] = await Promise.all([loadContent(), loadStoreSetting()]);
  const faqs = parseFaq(content.faq);
  const contacts = resolveContacts(store);
  const whatsapp = contacts.whatsapp;
  const email = contacts.email;

  const guides = {
    pembelian: [
      "Pilih produk dan warna di Explore, lalu tambahkan ke tas belanja.",
      "Buka tas belanja, centang produk yang ingin dibayar, lalu lanjut ke checkout.",
      "Isi identitas penerima dan alamat, pilih ekspedisi, lalu buat pesanan.",
    ],
    pembayaran: [
      "Pilih metode pembayaran di halaman Midtrans.",
      "Selesaikan pembayaran sebelum 24 jam sejak pesanan dibuat.",
      "Status berubah menjadi Paid setelah notifikasi pembayaran diterima.",
    ],
    pengiriman: [
      "Ongkir dihitung dari kota dan kode pos tujuan.",
      "Nomor resi tampil di Track Order setelah admin mengisi atau ekspedisi mengabari.",
    ],
    retur: [
      "Ajukan retur dari menu Return & Refund maksimal 7 hari setelah Delivered.",
      "Sertakan alasan dan foto produk.",
      "Admin meninjau pengajuan, lalu refund diproses penuh per pesanan.",
    ],
  };

  return (
    <>
      <div className="wrap pt-8">
        <Breadcrumbs items={[{ href: "/", label: "Home" }, { label: "Customer Care" }]} />
      </div>

      <Section tint="cream">
        <h1>Customer Care</h1>
        <p className="measure mt-3 text-sm text-cocoa-600">
          Kami siap membantu pertanyaanmu soal produk, pembayaran, pengiriman, dan retur.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={whatsappLink(whatsapp)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary"
          >
            <MessageCircle aria-hidden="true" size={18} />
            WhatsApp
          </a>
          <a href={`mailto:${email}`} className="btn btn-secondary">
            <Mail aria-hidden="true" size={18} />
            Email
          </a>
        </div>
        <SocialLinks contacts={contacts} className="mt-4" />
        <p className="mt-3 text-xs text-cocoa-500">
          WhatsApp {whatsapp} dan email {email}.
        </p>
      </Section>

      <Section tint="white">
        <SectionHeading eyebrow="FAQ" title="Pertanyaan yang Sering Ditanya" />
        <div className="space-y-3">
          {faqs.map((faq) => (
            <details key={faq.q} className="card p-5">
              <summary className="cursor-pointer font-medium text-cocoa-800">{faq.q}</summary>
              <p className="measure mt-3 text-sm text-cocoa-600">{faq.a}</p>
            </details>
          ))}
        </div>
      </Section>

      <Section tint="blush">
        <SectionHeading eyebrow="Panduan" title="Panduan Belanja" />
        <div className="grid gap-6 md:grid-cols-2">
          <GuideCard title="Panduan Pembelian" steps={guides.pembelian} />
          <GuideCard title="Panduan Pembayaran" steps={guides.pembayaran} />
          <GuideCard title="Panduan Pengiriman" steps={guides.pengiriman} />
          <GuideCard title="Panduan Retur" steps={guides.retur} />
        </div>
      </Section>

      <Section tint="white">
        <SectionHeading eyebrow="Informasi" title="Informasi & Panduan" />
        <div className="grid gap-6 md:grid-cols-2">
          <div className="card p-6">
            <h3>Pembayaran</h3>
            <p className="measure mt-2 text-sm text-cocoa-600">{content.paymentInfo ?? ""}</p>
          </div>
          <div className="card p-6">
            <h3>Pengiriman</h3>
            <p className="measure mt-2 text-sm text-cocoa-600">{content.shippingInfo ?? ""}</p>
          </div>
        </div>
      </Section>

      <Section tint="cream">
        <SectionHeading eyebrow="Kebijakan" title="Privasi dan Terms" />
        <div className="grid gap-6 md:grid-cols-2">
          <div className="card p-6">
            <h3>Kebijakan Privasi</h3>
            <p className="measure mt-2 text-sm text-cocoa-600">{content.privacy ?? ""}</p>
          </div>
          <div className="card p-6">
            <h3>Syarat dan Ketentuan</h3>
            <p className="measure mt-2 text-sm text-cocoa-600">{content.terms ?? ""}</p>
          </div>
        </div>
      </Section>
    </>
  );
}

function GuideCard({ title, steps }: { title: string; steps: string[] }) {
  return (
    <div className="card p-6">
      <h3>{title}</h3>
      <ol className="mt-3 space-y-2 text-sm text-cocoa-600">
        {steps.map((step, i) => (
          <li key={step} className="flex gap-2">
            <span className="font-heading text-plum-600">{i + 1}.</span>
            {step}
          </li>
        ))}
      </ol>
    </div>
  );
}

function parseFaq(raw: string | undefined) {
  if (!raw) return [];
  return raw
    .split("||")
    .map((entry) => {
      const [q, a] = entry.split("|");
      return { q: q?.trim() ?? "", a: a?.trim() ?? "" };
    })
    .filter((item) => item.q);
}
