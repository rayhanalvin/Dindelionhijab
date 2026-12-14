import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { ToastRegion } from "@/components/ui/toast";
import { loadContent, loadContentBlocks, loadStoreSetting } from "@/lib/data";
import { CustomPublicContent } from "@/components/layout/custom-public-content";
import { resolveContacts } from "@/lib/contacts";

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
  let blocks: Awaited<ReturnType<typeof loadContentBlocks>> = {};
  try {
    [content, store, blocks] = await Promise.all([loadContent(), loadStoreSetting(), loadContentBlocks()]);
  } catch (error) {
    console.error("[public-layout] gagal memuat konten atau profil toko", error);
  }
  const contacts = resolveContacts(store);

  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <SiteHeader announcement={content.announcement ?? ""} />
      <main className="flex-1">
        <CustomPublicContent blocks={Object.values(blocks).filter((block) => block.key.startsWith("custom:"))} />
        {children}
      </main>
      <SiteFooter contacts={contacts} />
      <ToastRegion />
    </div>
  );
}
