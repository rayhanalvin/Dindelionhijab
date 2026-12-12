import { PageHeader } from "@/components/admin/admin-ui";
import { Guide } from "@/components/admin/guide";
import { HppCalculator } from "@/components/admin/finance-calculators";

export const dynamic = "force-dynamic";

export default function FinanceHppPage() {
  return (
    <div>
      <PageHeader title="HPP Calculator" subtitle="Hitung harga pokok produksi per unit." />
      <Guide title="Petunjuk HPP Calculator">
        <ul>
          <li>Masukkan komponen biaya produksi lalu jumlah unit untuk melihat HPP per unit.</li>
          <li>HPP per unit dipakai untuk menghitung laba kotor pesanan.</li>
          <li>Catat HPP aktual per SKU lewat Products &gt; Modal Persediaan Awal.</li>
        </ul>
      </Guide>
      <HppCalculator />
    </div>
  );
}
