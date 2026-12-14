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
  brandStory: "Home & Tentang Kami - Brand Story",
  material: "Home, Product Details & Style Guides - Material",
  styleInspiration: "Home & Style Guides - Inspirasi Gaya",
  vision: "Tentang Kami - Visi",
  mission: "Tentang Kami - Misi",
  values: "Tentang Kami - Values",
  journey: "Tentang Kami - Perjalanan",
  quality: "Tentang Kami - Komitmen Kualitas",
  faq: "Customer Care - FAQ",
  terms: "Customer Care - Syarat & Ketentuan",
  privacy: "Customer Care - Kebijakan Privasi",
  paymentInfo: "Pembayaran - Informasi & Panduan",
  shippingInfo: "Pengiriman - Informasi & Panduan",
  collectionsIntro: "Collections - Pengantar",
  navbarNote: "Navbar - Catatan",
  footerNote: "Footer - Catatan",
};

export default async function AdminContentPage() {
  const { blocks, slides, runningImages } = await adminContent();

  const routeLabels: Record<string, string> = {
    "/": "Publik - Home",
    "/tentang-kami": "Publik - Tentang Kami",
    "/explore": "Publik - Product Details",
    "/explore/style-guide": "Publik - Style Guide",
    "/explore/collections": "Publik - Collections",
    "/customer-care": "Publik - Customer Care",
    "/bag": "Pelanggan - Shopping Bag",
    "/track-order": "Pelanggan - Track Order",
    "/akun": "Pelanggan - Ringkasan",
    "/akun/profil": "Pelanggan - My Profile",
    "/akun/chat": "Pelanggan - Chat Admin",
    "/akun/pesanan": "Pelanggan - My Orders",
    "/akun/pembayaran": "Pelanggan - Pembayaran",
    "/akun/wishlist": "Pelanggan - Wishlist",
    "/akun/alamat": "Pelanggan - My Addresses",
    "/akun/ulasan": "Pelanggan - My Reviews",
    "/akun/voucher": "Pelanggan - My Vouchers",
    "/akun/return-refund": "Pelanggan - Return & Refund",
  };
  const grouped = blocks.map((b) => {
    const match = b.key.match(/^custom:(\/[^:]*):/);
    return {
      ...b,
      page: match ? (routeLabels[match[1]] ?? `Rute - ${match[1]}`) : (CONTENT_PAGE[b.key] ?? `Konten Tambahan - ${b.key}`),
    };
  });

  return (
    <div>
      <PageHeader
        title="Kelola Website"
        subtitle="Kelola seluruh konten halaman publik. Setiap perubahan yang di-Publish langsung tampil di website pelanggan tanpa deployment ulang."
      />

      <Guide title="Petunjuk pengelolaan Website">
        <ul>
          <li><strong>Carousel Home</strong>, <strong>Running Image</strong>, dan <strong>Blok Konten</strong> dikelola di bawah ini.</li>
          <li>Blok baru hanya dapat ditargetkan ke rute yang ada di navbar publik atau menu pelanggan: Home, Tentang Kami, Produk, Customer Care, bag, tracking, dan halaman akun.</li>
          <li>Field <strong>judul</strong> dan <strong>isi</strong> wajib. Gambar opsional (rekomendasi 1200x800 px landscape atau 900x1200 px portrait, WebP/JPG maksimal 5 MB) dan dapat diunggah langsung.</li>
          <li><strong>Layout</strong> mengatur posisi gambar terhadap deskripsi untuk bagian berpasangan (gantian kiri/kanan).</li>
          <li>Status <strong>Published</strong> menampilkan konten ke publik; <strong>Draft</strong> menyembunyikannya. Perubahan otomatis tersinkron setelah Simpan.</li>
          <li>Data produk, harga, stok, pesanan, dan pembayaran diambil dari modul masing-masing (Products, Orders, Pembayaran), bukan diisi ulang di sini.</li>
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
