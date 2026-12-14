"use client";

import { useState } from "react";
import { Card } from "@/components/admin/admin-ui";
import { Field } from "@/components/auth/auth-form";
import { formatRupiah } from "@/lib/format";

/** Kalkulator HPP (harga pokok produksi) per unit. */
export function HppCalculator() {
  const [material, setMaterial] = useState("0");
  const [label, setLabel] = useState("0");
  const [hangtag, setHangtag] = useState("0");
  const [packaging, setPackaging] = useState("0");
  const [other, setOther] = useState("0");
  const [qty, setQty] = useState("1");

  const totalCost =
    (Number(material) || 0) +
    (Number(label) || 0) +
    (Number(hangtag) || 0) +
    (Number(packaging) || 0) +
    (Number(other) || 0);
  const qtyValue = Number(qty);
  const validQty = Number.isInteger(qtyValue) && qtyValue > 0;
  const validCosts = [material, label, hangtag, packaging, other].every(
    (value) => Number.isFinite(Number(value)) && Number(value) >= 0,
  );
  const perUnit = validQty && validCosts ? Math.round(totalCost / qtyValue) : null;

  return (
    <Card title="HPP Calculator">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="c-material" label="Biaya kain/material" type="number" value={material} onChange={setMaterial} />
        <Field id="c-label" label="Biaya label" type="number" value={label} onChange={setLabel} />
        <Field id="c-hangtag" label="Biaya hangtag" type="number" value={hangtag} onChange={setHangtag} />
        <Field id="c-pack" label="Biaya packaging" type="number" value={packaging} onChange={setPackaging} />
        <Field id="c-other" label="Biaya lain" type="number" value={other} onChange={setOther} />
        <Field id="c-qty" label="Jumlah unit" type="number" value={qty} onChange={setQty} hint="Wajib bilangan bulat positif." />
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <p className="rounded-[8px] border border-plum-100 bg-plum-50 px-3 py-2 text-sm">
          Total biaya: <strong>{formatRupiah(totalCost)}</strong>
        </p>
        <p className="rounded-[8px] border border-plum-100 bg-plum-50 px-3 py-2 text-sm">
          HPP per unit: <strong>{perUnit === null ? "Masukkan jumlah unit bulat positif" : formatRupiah(perUnit)}</strong>
        </p>
      </div>
    </Card>
  );
}

/** Kalkulator harga jual dan margin berdasarkan HPP. */
export function PricingCalculator() {
  const [hpp, setHpp] = useState("0");
  const [margin, setMargin] = useState("50");

  const hppValue = Number(hpp);
  const marginValue = Number(margin);
  const validHpp = Number.isFinite(hppValue) && hppValue >= 0;
  const validMargin = Number.isFinite(marginValue) && marginValue >= 0 && marginValue <= 95;
  const valid = validHpp && validMargin;
  const price = valid ? Math.round(hppValue / (1 - marginValue / 100)) : null;
  const profit = price === null ? null : price - hppValue;

  return (
    <Card title="Pricing Calculator">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="p-hpp" label="HPP per unit" type="number" value={hpp} onChange={setHpp} />
        <Field id="p-margin" label="Margin target (%)" type="number" value={margin} onChange={setMargin} hint="0 - 95%." />
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <p className="rounded-[8px] border border-plum-100 bg-plum-50 px-3 py-2 text-sm">
          Harga jual disarankan: <strong>{price === null ? "Input tidak valid" : formatRupiah(price)}</strong>
        </p>
        <p className="rounded-[8px] border border-plum-100 bg-plum-50 px-3 py-2 text-sm">
          Laba per unit: <strong>{profit === null ? "Belum dapat dihitung" : formatRupiah(profit)}</strong>
        </p>
      </div>
    </Card>
  );
}
