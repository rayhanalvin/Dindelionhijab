import Link from "next/link";
import { PageHeader, Card, DataTable, EmptyRow } from "@/components/admin/admin-ui";
import { Guide } from "@/components/admin/guide";
import { adminVariants } from "@/lib/admin-queries";
import { formatRupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

/**
 * Varian Warna: daftar semua warna/SKU tiap produk. Penambahan dan perubahan
 * varian dilakukan lewat form produk (Products > Daftar Produk) agar harga,
 * SKU, dan media tetap konsisten satu tempat.
 */
export default async function AdminProductVariantsPage() {
  const variants = await adminVariants();

  return (
    <div>
      <PageHeader
        title="Varian Warna"
        subtitle="Semua warna dan SKU tiap produk beserta harga dan stoknya."
      />
      <Guide title="Petunjuk pengelolaan Varian Warna">
        <ul>
          <li>Varian dikelola di dalam form produk: buka <strong>Products &gt; Daftar Produk</strong>, lalu Edit produk.</li>
          <li>Setiap varian punya warna, kode HEX, SKU unik, harga, promo, dan stok minimum.</li>
          <li>Halaman ini hanya untuk memantau; perubahan harga/stok dilakukan di form produk atau Stok Masuk & Keluar.</li>
        </ul>
      </Guide>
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
                <td className="px-3 py-2">{v.productName}</td>
                <td className="px-3 py-2">{v.colorName}</td>
                <td className="px-3 py-2">
                  <span className="inline-flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full border border-mauve" style={{ backgroundColor: v.colorHex }} />
                    <span className="font-mono text-xs">{v.colorHex}</span>
                  </span>
                </td>
                <td className="px-3 py-2 font-mono text-xs">{v.sku}</td>
                <td className="px-3 py-2">{formatRupiah(v.price)}</td>
                <td className="px-3 py-2">{v.promoPrice > 0 ? formatRupiah(v.promoPrice) : "-"}</td>
                <td className="px-3 py-2">{v.stokSiap}</td>
                <td className="px-3 py-2">{v.minimum}</td>
              </tr>
            ))
          )}
        </DataTable>
      </Card>
    </div>
  );
}
