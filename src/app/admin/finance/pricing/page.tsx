import { PageHeader } from "@/components/admin/admin-ui";
import { Guide } from "@/components/admin/guide";
import { PricingCalculator } from "@/components/admin/finance-calculators";

export const dynamic = "force-dynamic";

export default function FinancePricingPage() {
  return (
    <div>
      <PageHeader title="Pricing Calculator" subtitle="Hitung harga jual dari HPP dan target margin." />
      <Guide title="Petunjuk Pricing Calculator">
        <ul>
          <li>Masukkan HPP per unit dan margin target untuk mendapatkan harga jual disarankan.</li>
          <li>Bandingkan dengan harga jual produk yang berlaku di menu Products.</li>
        </ul>
      </Guide>
      <PricingCalculator />
    </div>
  );
}
