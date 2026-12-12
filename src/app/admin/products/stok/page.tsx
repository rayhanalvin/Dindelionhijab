import { PageHeader, Card, DataTable, EmptyRow } from "@/components/admin/admin-ui";
import { Guide } from "@/components/admin/guide";
import { StockAdjuster } from "@/components/admin/stock-adjuster";
import { adminVariants } from "@/lib/admin-queries";

export const dynamic = "force-dynamic";

/** Stok Masuk & Keluar: penyesuaian stok manual per SKU (Bab 6 bagian W). */
export default async function AdminProductStockPage() {
  const variants = await adminVariants();

  return (
    <div>
      <PageHeader
        title="Stok Masuk & Keluar"
        subtitle="Catat penambahan, pengurangan, atau penandaan barang cacat."
      />
      <Guide title="Petunjuk pengelolaan Stok Masuk & Keluar">
        <ul>
          <li><strong>Stok Masuk</strong> menambah stok siap (mis. restock).</li>
          <li><strong>Stok Keluar</strong> mengurangi stok siap (mis. barang keluar non-penjualan).</li>
          <li><strong>Tandai Cacat</strong> memindahkan stok ke kolom cacat tanpa mengubah total.</li>
          <li>Semua penyesuaian tercatat pada Riwayat Persediaan dan tidak memengaruhi modal usaha.</li>
        </ul>
      </Guide>
      <Card>
        <StockAdjuster
          variants={variants.map((v) => ({ id: v.id, productName: v.productName, colorName: v.colorName, sku: v.sku, stokSiap: v.stokSiap }))}
        />
        <DataTable head={["Produk", "Warna", "SKU", "Stok Siap", "Minimum"]}>
          {variants.length === 0 ? (
            <EmptyRow colSpan={5} label="Belum ada varian produk." />
          ) : (
            variants.map((v) => (
              <tr key={v.id}>
                <td className="px-3 py-2">{v.productName}</td>
                <td className="px-3 py-2">{v.colorName}</td>
                <td className="px-3 py-2 font-mono text-xs">{v.sku}</td>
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
