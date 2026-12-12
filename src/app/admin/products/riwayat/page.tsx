import { PageHeader, Card, DataTable, EmptyRow } from "@/components/admin/admin-ui";
import { Guide } from "@/components/admin/guide";
import { adminInventoryPurchases, adminStockMovements } from "@/lib/admin-queries";
import { formatDateTime, formatRupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

const MOVE_LABEL: Record<string, string> = {
  MASUK: "Stok Masuk",
  KELUAR: "Stok Keluar",
  RESERVASI: "Reservasi",
  LEPAS_RESERVASI: "Lepas Reservasi",
  ALOKASI_TERJUAL: "Terjual",
  CACAT: "Cacat",
  RETUR: "Retur",
};

/** Riwayat Persediaan: gabungan pergerakan stok dan pembelian barang. */
export default async function AdminProductHistoryPage() {
  const [moves, purchases] = await Promise.all([adminStockMovements(), adminInventoryPurchases()]);

  return (
    <div>
      <PageHeader
        title="Riwayat Persediaan"
        subtitle="Seluruh pergerakan stok dan catatan pembelian barang."
      />
      <Guide title="Petunjuk pengelolaan Riwayat Persediaan">
        <ul>
          <li>Riwayat mencatat setiap perubahan stok: masuk, keluar, reservasi, penjualan, cacat, dan retur.</li>
          <li>Referensi menunjukkan sumber perubahan (ORDER, PURCHASE, MANUAL, dll.).</li>
          <li>Data ini tidak dapat diubah manual; gunakan penyesuaian stok bila perlu koreksi.</li>
        </ul>
      </Guide>

      <Card title="Pergerakan Stok" className="mb-6">
        <DataTable head={["Waktu", "SKU", "Warna", "Jenis", "Jumlah", "Referensi", "Catatan"]}>
          {moves.length === 0 ? (
            <EmptyRow colSpan={7} label="Belum ada pergerakan stok." />
          ) : (
            moves.map((m) => (
              <tr key={m.id}>
                <td className="px-3 py-2 text-xs text-cocoa-500">{formatDateTime(m.createdAt)}</td>
                <td className="px-3 py-2 font-mono text-xs">{m.sku}</td>
                <td className="px-3 py-2">{m.colorName}</td>
                <td className="px-3 py-2">{MOVE_LABEL[m.type] ?? m.type}</td>
                <td className="px-3 py-2">{m.qty}</td>
                <td className="px-3 py-2 text-xs text-cocoa-500">{m.refType} {m.refId}</td>
                <td className="px-3 py-2 text-xs text-cocoa-500">{m.note ?? "-"}</td>
              </tr>
            ))
          )}
        </DataTable>
      </Card>

      <Card title="Pembelian Barang">
        <DataTable head={["Tanggal", "Produk", "Warna", "SKU", "Jumlah", "HPP/unit", "Total Modal"]}>
          {purchases.length === 0 ? (
            <EmptyRow colSpan={7} label="Belum ada pembelian barang." />
          ) : (
            purchases.map((p) => (
              <tr key={p.id}>
                <td className="px-3 py-2 text-xs text-cocoa-500">{new Date(p.date).toLocaleDateString("id-ID")}</td>
                <td className="px-3 py-2">{p.productName}</td>
                <td className="px-3 py-2">{p.colorName}</td>
                <td className="px-3 py-2 font-mono text-xs">{p.sku}</td>
                <td className="px-3 py-2">{p.qty}</td>
                <td className="px-3 py-2">{formatRupiah(p.hppPerUnit)}</td>
                <td className="px-3 py-2 font-medium">{formatRupiah(p.totalCost)}</td>
              </tr>
            ))
          )}
        </DataTable>
      </Card>
    </div>
  );
}
