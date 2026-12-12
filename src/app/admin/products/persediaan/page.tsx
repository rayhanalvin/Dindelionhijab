import { PageHeader, Card, DataTable, EmptyRow } from "@/components/admin/admin-ui";
import { Guide } from "@/components/admin/guide";
import { StatusBadge } from "@/components/ui/badges";
import { adminInventory, adminInventoryPurchases } from "@/lib/admin-queries";
import { formatRupiah, stockAvailable } from "@/lib/format";

export const dynamic = "force-dynamic";

/**
 * Persediaan Barang (Bab 6 bagian W): stok per SKU beserta ringkasan nilai
 * persediaan. Fungsi ini dulu berada di menu Inventory yang digabung ke Products.
 */
export default async function AdminProductInventoryPage() {
  const [inventory, purchases] = await Promise.all([adminInventory(), adminInventoryPurchases()]);

  const totalQty = inventory.reduce((s, r) => s + r.stokSiap, 0);
  const totalTerjual = inventory.reduce((s, r) => s + r.terjual, 0);
  const totalCacat = inventory.reduce((s, r) => s + r.cacat, 0);
  const nilaiPersediaan = inventory.reduce((s, r) => s + Math.max(0, r.stokSiap) * r.hppUnit, 0);
  const nilaiModal = purchases.reduce((s, p) => s + p.totalCost, 0);

  return (
    <div>
      <PageHeader
        title="Persediaan Barang"
        subtitle="Stok tiap SKU, nilai persediaan, dan modal persediaan awal."
      />
      <Guide title="Petunjuk pengelolaan Persediaan">
        <ul>
          <li>Nilai persediaan = stok siap x HPP per unit (dari pembelian terbaru).</li>
          <li>Modal persediaan dihitung dari total pembelian barang, terpisah dari Modal Usaha di Finance agar tidak tercatat ganda.</li>
          <li>Stok bertambah lewat <strong>Modal Persediaan Awal</strong> atau <strong>Stok Masuk</strong>; penjualan mengurangi stok otomatis.</li>
          <li>Stok tersedia = stok siap - reserved (reservasi pesanan belum lunas).</li>
        </ul>
      </Guide>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card><p className="text-xs uppercase text-cocoa-500">Total Barang</p><p className="font-heading text-2xl">{totalQty} unit</p></Card>
        <Card><p className="text-xs uppercase text-cocoa-500">Nilai Persediaan</p><p className="font-heading text-2xl">{formatRupiah(nilaiPersediaan)}</p></Card>
        <Card><p className="text-xs uppercase text-cocoa-500">Modal Persediaan</p><p className="font-heading text-2xl">{formatRupiah(nilaiModal)}</p></Card>
        <Card><p className="text-xs uppercase text-cocoa-500">Terjual / Cacat</p><p className="font-heading text-2xl">{totalTerjual} / {totalCacat}</p></Card>
      </div>

      <Card title="Stok per SKU">
        <DataTable head={["Produk", "Warna", "SKU", "Tersedia", "Reserved", "Terjual", "Cacat", "Min", "HPP/unit"]}>
          {inventory.length === 0 ? (
            <EmptyRow colSpan={9} label="Belum ada varian produk." />
          ) : (
            inventory.map((row) => {
              const available = stockAvailable(row.stokSiap, row.reserved);
              const below = available < row.minimum;
              return (
                <tr key={row.variantId}>
                  <td className="px-3 py-2">{row.productName}</td>
                  <td className="px-3 py-2">
                    <span className="inline-flex items-center gap-2">
                      <span className="h-3 w-3 rounded-full border border-mauve" style={{ backgroundColor: row.colorHex }} />
                      {row.colorName}
                    </span>
                  </td>
                  <td className="px-3 py-2 font-mono text-xs">{row.sku}</td>
                  <td className="px-3 py-2">
                    {available}
                    {below ? <StatusBadge label="Di bawah minimum" tone="warning" /> : null}
                  </td>
                  <td className="px-3 py-2">{row.reserved}</td>
                  <td className="px-3 py-2">{row.terjual}</td>
                  <td className="px-3 py-2">{row.cacat}</td>
                  <td className="px-3 py-2">{row.minimum}</td>
                  <td className="px-3 py-2">{formatRupiah(row.hppUnit)}</td>
                </tr>
              );
            })
          )}
        </DataTable>
      </Card>
    </div>
  );
}
