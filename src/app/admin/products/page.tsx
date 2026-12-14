import Image from "next/image";
import Link from "next/link";
import { PageHeader, Card, DataTable, EmptyRow } from "@/components/admin/admin-ui";
import { Guide } from "@/components/admin/guide";
import { Tabs } from "@/components/ui/tabs";
import { StatusBadge, DemoBadge } from "@/components/ui/badges";
import { ProductActions } from "@/components/admin/product-actions";
import { ProductDialog } from "@/components/admin/product-form";
import { TaxonomyManager } from "@/components/admin/taxonomy-manager";
import { adminProducts, adminProductOptions, adminTaxonomy, adminVariants } from "@/lib/admin-queries";
import { formatRupiah } from "@/lib/format";
import { PRODUCT_STATUS_LABEL } from "@/lib/types";

export const dynamic = "force-dynamic";

/**
 * Kelola Produk: menggabungkan Daftar Produk, Kategori & Koleksi, dan Varian
 * Warna dalam satu halaman dengan tab (Bab 5, Bab 7).
 */
export default async function AdminProductsPage() {
  const [products, { categories, collections }, taxonomy, variants] = await Promise.all([
    adminProducts(),
    adminProductOptions(),
    adminTaxonomy(),
    adminVariants(),
  ]);

  const produkTab = (
    <div>
      <div className="mb-4 flex justify-end">
        <ProductDialog mode="create" categories={categories} collections={collections} />
      </div>
      <Card>
        <DataTable head={["Foto", "Kode", "Nama", "Harga", "Warna (SKU)", "Status", "Aksi"]}>
          {products.length === 0 ? (
            <EmptyRow colSpan={7} label="Belum ada produk. Klik Tambah Produk untuk mulai." />
          ) : (
            products.map((product) => {
              const photo =
                product.media[0]?.url ?? product.variants.flatMap((v) => v.media)[0]?.url ?? "";
              return (
                <tr key={product.id}>
                  <td className="px-3 py-3">
                    <div className="relative h-12 w-12 overflow-hidden rounded-[8px] border border-plum-100 bg-cream-200">
                      {photo ? (
                        photo.startsWith("data:") ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={photo} alt={`Foto produk ${product.name}`} className="h-full w-full object-cover" />
                        ) : (
                          <Image
                            src={photo}
                            alt={`Foto produk ${product.name}`}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        )
                      ) : null}
                    </div>
                  </td>
                  <td className="px-3 py-3 font-mono text-xs">{product.code}</td>
                  <td className="px-3 py-3">
                    <span className="inline-flex items-center gap-2">
                      {product.name}
                      {product.isDemo ? <DemoBadge /> : null}
                    </span>
                  </td>
                  <td className="px-3 py-3">{formatRupiah(product.promoPrice ?? product.basePrice)}</td>
                  <td className="px-3 py-3 text-xs text-cocoa-500">
                    {product.variants.map((v) => v.sku).join(", ") || "-"}
                  </td>
                  <td className="px-3 py-3">
                    <StatusBadge
                      label={PRODUCT_STATUS_LABEL[product.status]}
                      tone={product.status === "PUBLISHED" ? "success" : product.status === "COMING_SOON" ? "brand" : "neutral"}
                    />
                  </td>
                  <td className="px-3 py-3">
                    <ProductActions
                      product={{
                        id: product.id,
                        status: product.status,
                        code: product.code,
                        name: product.name,
                        slug: product.slug,
                        description: product.description,
                        material: product.material,
                        size: product.size,
                        texture: product.texture,
                        draping: product.draping,
                        finishing: product.finishing,
                        careInstructions: product.careInstructions,
                        packaging: product.packaging,
                        weightGram: String(product.weightGram),
                        basePrice: String(product.basePrice),
                        promoPrice: product.promoPrice !== null ? String(product.promoPrice) : "",
                        isFeatured: product.isFeatured,
                        seoTitle: product.seoTitle ?? "",
                        seoDescription: product.seoDescription ?? "",
                        categoryId: product.categoryId ?? "",
                        collectionId: product.collectionId ?? "",
                        variants: product.variants.map((v) => ({
                          id: v.id,
                          colorName: v.colorName,
                          colorHex: v.colorHex,
                          sku: v.sku,
                          price: String(v.price),
                          promoPrice: v.promoPrice !== null ? String(v.promoPrice) : "",
                          stokSiap: String(v.stokSiap),
                          minimum: String(v.minimum),
                          imageUrl: v.media[0]?.url ?? "",
                        })),
                      }}
                      categories={categories}
                      collections={collections}
                    />
                  </td>
                </tr>
              );
            })
          )}
        </DataTable>
      </Card>
      <p className="mt-4 text-xs text-cocoa-500">
        SKU berformat DH-[KODE PRODUK]-[KODE WARNA]-[UKURAN] dan wajib unik. Harga
        jual wajib lebih besar dari 0. Promo harus lebih kecil dari harga normal.
        Produk Published wajib punya minimal satu warna dan satu foto.
      </p>
    </div>
  );

  const kategoriTab = (
    <TaxonomyManager categories={taxonomy.categories} collections={taxonomy.collections} />
  );

  const varianTab = (
    <Card
      action={
        <Link href="/admin/products" className="btn btn-secondary">
          Kelola di Daftar Produk
        </Link>
      }
    >
      <DataTable head={["Produk", "Warna", "Hex", "SKU", "Harga", "Promo", "Stok Siap", "Min"]}>
        {variants.length === 0 ? (
          <EmptyRow colSpan={8} label="Belum ada varian produk." />
        ) : (
          variants.map((v) => (
            <tr key={v.id}>
              <td className="px-3 py-3">{v.productName}</td>
              <td className="px-3 py-3">{v.colorName}</td>
              <td className="px-3 py-3">
                <span className="inline-flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full border border-mauve" style={{ backgroundColor: v.colorHex }} />
                  <span className="font-mono text-xs">{v.colorHex}</span>
                </span>
              </td>
              <td className="px-3 py-3 font-mono text-xs">{v.sku}</td>
              <td className="px-3 py-3">{formatRupiah(v.price)}</td>
              <td className="px-3 py-3">{v.promoPrice > 0 ? formatRupiah(v.promoPrice) : "-"}</td>
              <td className="px-3 py-3">{v.stokSiap}</td>
              <td className="px-3 py-3">{v.minimum}</td>
            </tr>
          ))
        )}
      </DataTable>
    </Card>
  );

  return (
    <div>
      <PageHeader
        title="Kelola Produk"
        subtitle="Daftar produk, kategori & koleksi, dan varian warna dalam satu tempat."
      />
      <Guide title="Petunjuk pengelolaan Produk">
        <ul>
          <li>Produk berstatus <strong>Published</strong> tampil di katalog <strong>Explore</strong> dan Home.</li>
          <li>Setiap produk membutuhkan minimal satu varian warna (SKU unik) dan minimal satu foto bila akan dipublikasikan.</li>
          <li>Atur harga jual, promo (harus lebih kecil dari harga normal), berat, HPP, dan foto pada form produk.</li>
          <li>Kelola stok di tab <strong>Kelola Persediaan</strong> dan <strong>Riwayat Persediaan</strong> pada menu Products.</li>
        </ul>
      </Guide>
      <Tabs
        items={[
          { id: "produk", label: "Daftar Produk", content: produkTab },
          { id: "kategori", label: "Kategori & Koleksi", content: kategoriTab },
          { id: "varian", label: "Varian Warna", content: varianTab },
        ]}
      />
    </div>
  );
}
