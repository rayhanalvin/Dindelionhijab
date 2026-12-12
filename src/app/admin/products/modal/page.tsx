import { PageHeader, Card } from "@/components/admin/admin-ui";
import { Guide } from "@/components/admin/guide";
import { InventoryPurchases } from "@/components/admin/inventory-purchases";
import { adminInventoryPurchases, adminVariants } from "@/lib/admin-queries";
import { formatRupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

/** Modal Persediaan Awal (Bab 6 bagian W). */
export default async function AdminProductModalPage() {
  const [purchases, variants] = await Promise.all([
    adminInventoryPurchases(),
    adminVariants(),
  ]);
  const totalModal = purchases.reduce((s, p) => s + p.totalCost, 0);
  const totalQty = purchases.reduce((s, p) => s + p.qty, 0);

  return (
    <div>
      <PageHeader
        title="Modal Persediaan Awal"
        subtitle="Catat pembelian/persediaan barang beserta HPP untuk menghitung modal persediaan."
      />
      <Guide title="Petunjuk pengelolaan Modal Persediaan">
        <ul>
          <li>Total modal dihitung otomatis = jumlah barang x HPP per unit.</li>
          <li>Menambah data menambah stok siap dan mencatat HPP terbaru untuk perhitungan laba.</li>
          <li>Modal persediaan berbeda dari Modal Usaha di Finance; jangan mencatat modal yang sama dua kali.</li>
        </ul>
      </Guide>
      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <Card><p className="text-xs uppercase text-cocoa-500">Total Modal Persediaan</p><p className="font-heading text-2xl">{formatRupiah(totalModal)}</p></Card>
        <Card><p className="text-xs uppercase text-cocoa-500">Total Barang Dibeli</p><p className="font-heading text-2xl">{totalQty} unit</p></Card>
      </div>
      <Card>
        <InventoryPurchases
          purchases={purchases}
          variants={variants.map((v) => ({ id: v.id, productName: v.productName, colorName: v.colorName, sku: v.sku }))}
          title="Persediaan"
        />
      </Card>
    </div>
  );
}
