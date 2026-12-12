import { PageHeader } from "@/components/admin/admin-ui";
import { Guide } from "@/components/admin/guide";
import { ContentManager } from "@/components/admin/content-manager";
import { RunningImageManager } from "@/components/admin/running-image-manager";
import { CarouselManager } from "@/components/admin/carousel-manager";
import { adminContent } from "@/lib/admin-queries";

export const dynamic = "force-dynamic";

/** Kelompok blok konten berdasarkan halaman publik tempat konten tampil. */
const CONTENT_PAGE: Record<string, string> = {
  announcement: "Home - Announcement Bar",
  heroSlides: "Home - Carousel",
  runningImages: "Home - Running Image",
  brandStory: "Home & Tentang Kami - Brand Story",
  vision: "Tentang Kami - Visi",
  mission: "Tentang Kami - Misi",
  values: "Tentang Kami - Values",
  journey: "Tentang Kami - Perjalanan",
  quality: "Tentang Kami - Komitmen Kualitas",
  material: "Product Details & Style Guide - Material",
  styleInspiration: "Style Guides - Inspirasi",
  faq: "Customer Care - FAQ",
  terms: "Customer Care - Syarat & Ketentuan",
  privacy: "Customer Care - Kebijakan Privasi",
  footerStore: "Footer - Profil Toko",
};

export default async function AdminContentPage() {
  const { blocks, slides, runningImages } = await adminContent();

  const grouped = blocks.map((b) => ({
    ...b,
    page: CONTENT_PAGE[b.key] ?? `Lainnya - ${b.key}`,
  }));

  return (
    <div>
      <PageHeader
        title="Kelola Website"
        subtitle="Kelola seluruh konten halaman publik. Setiap perubahan yang di-Publish langsung tampil di website pelanggan."
      />

      <Guide title="Petunjuk pengelolaan Website">
        <ul>
          <li><strong>Carousel</strong> tampil paling atas pada halaman Home (gambar banner bergeser otomatis).</li>
          <li><strong>Running Image</strong> adalah strip gambar bergerak di bawah carousel Home.</li>
          <li><strong>Blok Konten</strong> dikelompokkan per halaman: Home, Tentang Kami, Product Details, Style Guides, Collections, Customer Care, dan Footer.</li>
          <li>Field <strong>judul</strong> dan <strong>isi</strong> wajib; <strong>gambar</strong> opsional (rekomendasi 1200x800 px, WebP/JPG maksimal 5 MB).</li>
          <li>Status <strong>Published</strong> menampilkan konten ke publik; <strong>Draft</strong> menyembunyikannya.</li>
          <li>Teks kebijakan mendukung penulisan multiline. Perubahan tersinkron otomatis setelah Simpan.</li>
        </ul>
      </Guide>

      <div className="space-y-6">
        <CarouselManager slides={slides} />
        <RunningImageManager images={runningImages} />
        <ContentManager blocks={grouped} />
      </div>
    </div>
  );
}
