import { PageHeader, Card, DataTable, EmptyRow } from "@/components/admin/admin-ui";
import { StatusBadge } from "@/components/ui/badges";
import { adminInventory, adminStockMovements } from "@/lib/admin-queries";
import { formatDateTime, formatRupiah, stockAvailable } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminInventoryPage() {
  const [inventory, moves] = await Promise.all([adminInventory(), adminStockMovements()]);
  const nilaiPersediaan = inventory.reduce((s, r) => s + Math.max(0, r.stokSiap) * r.hppUnit, 0);

  return (
    <div>
      <PageHeader
        title="Inventory"
        subtitle="Stok per SKU dan batch, riwayat pergerakan, stok minimum, dan nilai persediaan."
      />

      <Card title={`Nilai Persediaan: ${formatRupiah(nilaiPersediaan)}`}>
        <DataTable head={["Produk", "Warna", "SKU", "Tersedia", "Reserved", "Terjual", "Cacat", "Min"]}>
          {inventory.length === 0 ? (
            <EmptyRow colSpan={8} label="Belum ada stok." />
          ) : (
            inventory.map((row) => {
              const available = stockAvailable(row.stokSiap, row.reserved);
              const below = available < row.minimum;
              return (
                <tr key={row.variantId}>
                  <td className="px-3 py-3">{row.productName}</td>
                  <td className="px-3 py-3">
                    <span className="flex items-center gap-2 text-xs">
                      <span aria-hidden="true" className="h-3 w-3 rounded-full border border-plum-200" style={{ backgroundColor: row.colorHex }} />
                      {row.colorName}
                    </span>
                  </td>
                  <td className="px-3 py-3 font-mono text-xs">{row.sku}</td>
                  <td className="px-3 py-3">
                    {available}
                    {below ? <StatusBadge label="Di bawah minimum" tone="warning" /> : null}
                  </td>
                  <td className="px-3 py-3">{row.reserved}</td>
                  <td className="px-3 py-3">{row.terjual}</td>
                  <td className="px-3 py-3">{row.cacat}</td>
                  <td className="px-3 py-3">{row.minimum}</td>
                </tr>
              );
            })
          )}
        </DataTable>
      </Card>

      <Card title="Riwayat Pergerakan Stok" className="mt-6">
        <DataTable head={["Waktu", "SKU", "Tipe", "Jumlah", "Referensi", "Catatan"]}>
          {moves.length === 0 ? (
            <EmptyRow colSpan={6} label="Belum ada pergerakan stok." />
          ) : (
            moves.map((move) => (
              <tr key={move.id}>
                <td className="px-3 py-3 text-xs text-cocoa-500">{formatDateTime(move.createdAt)}</td>
                <td className="px-3 py-3 font-mono text-xs">{move.sku}</td>
                <td className="px-3 py-3">{move.type}</td>
                <td className="px-3 py-3">{move.qty}</td>
                <td className="px-3 py-3 text-xs text-cocoa-500">{move.refType} {move.refId}</td>
                <td className="px-3 py-3 text-xs text-cocoa-500">{move.note}</td>
              </tr>
            ))
          )}
        </DataTable>
      </Card>

      <p className="mt-4 text-xs text-cocoa-500">
        Stok tersedia = stok siap jual - reserved. Reservasi dibuat saat checkout,
        berubah menjadi terjual saat Paid, dan dilepas saat pesanan Cancelled atau
        kedaluwarsa. Pencatatan yang sama tidak dapat masuk dua kali.
      </p>
    </div>
  );
}
