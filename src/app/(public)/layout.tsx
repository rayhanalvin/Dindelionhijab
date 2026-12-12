import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { ToastRegion } from "@/components/ui/toast";
import { loadContent, loadStoreSetting } from "@/lib/data";

/**
 * Halaman publik selalu dirender saat diminta. Ini menjaga konten dan
 * pengaturan toko tetap segar dari database, dan yang lebih penting: build
 * Vercel tidak lagi memanggil database saat proses build (Bab 10). Tanpa ini,
 * setiap halaman di bawah layout ini ikut diprerender statis sehingga build
 * gagal bila koneksi database tidak tersedia (mis. Neon autosuspend).
 */
export const dynamic = "force-dynamic";

/**
 * Layout Publik: dipakai seluruh halaman publik dan halaman pelanggan.
 * Navbar menyesuaikan sesi: publik melihat Daftar dan Login, pelanggan
 * melihat Shopping Bag, Track Order, Account Menu, dan sapaan.
 */
export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  // Konten dan profil toko bersifat tambahan: bila database sedang tidak dapat
  // dijangkau sesaat, halaman tetap tampil dengan nilai bawaan dan kesalahan
  // dicatat di log server (Bab 8; bukan try/catch kosong).
  let content: Record<string, string> = {};
  let store: Awaited<ReturnType<typeof loadStoreSetting>> = null;
  try {
    [content, store] = await Promise.all([loadContent(), loadStoreSetting()]);
  } catch (error) {
    console.error("[public-layout] gagal memuat konten atau profil toko", error);
  }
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
