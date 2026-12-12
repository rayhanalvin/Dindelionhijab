import Image from "next/image";
import { PageHeader, Card, DataTable, EmptyRow } from "@/components/admin/admin-ui";
import { Guide } from "@/components/admin/guide";
import { StatusBadge } from "@/components/ui/badges";
import { ProductActions } from "@/components/admin/product-actions";
import { ProductDialog } from "@/components/admin/product-form";
import { adminProducts, adminProductOptions } from "@/lib/admin-queries";
import { formatRupiah } from "@/lib/format";
import { PRODUCT_STATUS_LABEL } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const [products, { categories, collections }] = await Promise.all([
    adminProducts(),
    adminProductOptions(),
  ]);

  return (
    <div>
      <PageHeader
        title="Daftar Produk"
        subtitle="Tambah, edit, dan hapus produk beserta varian warna, foto, harga, dan status."
        action={
          <ProductDialog mode="create" categories={categories} collections={collections} />
        }
      />
      <Guide title="Petunjuk pengelolaan Produk">
        <ul>
          <li>Produk berstatus <strong>Published</strong> tampil di katalog <strong>Explore</strong> dan Home.</li>
          <li>Setiap produk membutuhkan minimal satu varian warna (SKU unik) dan minimal satu foto bila akan dipublikasikan.</li>
          <li>Atur harga jual, promo (harus lebih kecil dari harga normal), berat, dan HPP untuk perhitungan laba.</li>
          <li>Gunakan submenu <strong>Persediaan</strong> dan <strong>Modal Persediaan Awal</strong> di sidebar untuk mengelola stok.</li>
        </ul>
      </Guide>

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
                        <Image
                          src={photo}
                          alt={`Foto produk ${product.name}`}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      ) : null}
                    </div>
                  </td>
                  <td className="px-3 py-3 font-mono text-xs">{product.code}</td>
                  <td className="px-3 py-3">{product.name}</td>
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
}
