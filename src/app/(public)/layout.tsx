import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { ToastRegion } from "@/components/ui/toast";
import { loadContent, loadStoreSetting } from "@/lib/data";

/**
 * Layout Publik: dipakai seluruh halaman publik dan halaman pelanggan.
 * Navbar menyesuaikan sesi: publik melihat Daftar dan Login, pelanggan
 * melihat Shopping Bag, Track Order, Account Menu, dan sapaan.
 */
export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [content, store] = await Promise.all([loadContent(), loadStoreSetting()]);
  const contacts = {
    whatsapp: store?.whatsapp ?? "085882076908",
    email: store?.email ?? "dindelionhijab@gmail.com",
    instagram: store?.instagram ?? "https://www.instagram.com/dindelionhijab/",
    tiktok: store?.tiktok ?? "https://www.tiktok.com/@dindelionhijab?_r=1&_t=ZS-9CALiqMkVJF",
  };

  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <SiteHeader announcement={content.announcement ?? ""} />
      <main className="flex-1">{children}</main>
      <SiteFooter contacts={contacts} />
      <ToastRegion />
    </div>
  );
}
