import { PageHeader, Card } from "@/components/admin/admin-ui";
import { Guide } from "@/components/admin/guide";
import { TaxonomyManager } from "@/components/admin/taxonomy-manager";
import { adminTaxonomy } from "@/lib/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminProductTaxonomyPage() {
  const { categories, collections } = await adminTaxonomy();

  return (
    <div>
      <PageHeader
        title="Kategori & Koleksi"
        subtitle="Kelola pengelompokan produk untuk katalog dan halaman koleksi."
      />
      <Guide title="Petunjuk pengelolaan Kategori & Koleksi">
        <ul>
          <li>Kategori tampil sebagai filter pada halaman <strong>Explore</strong> (publik).</li>
          <li>Koleksi tampil di halaman <strong>Collections</strong> beserta foto campaign dan tanggal launching.</li>
          <li>Menghapus kategori/koleksi tidak menghapus produk; produk hanya dilepas dari pengelompokannya.</li>
          <li>Perubahan langsung tersinkronisasi ke halaman publik setelah disimpan.</li>
        </ul>
      </Guide>
      <Card>
        <p className="text-sm text-cocoa-600">
          Total {categories.length} kategori dan {collections.length} koleksi.
        </p>
      </Card>
      <div className="mt-6">
        <TaxonomyManager categories={categories} collections={collections} />
      </div>
    </div>
  );
}
