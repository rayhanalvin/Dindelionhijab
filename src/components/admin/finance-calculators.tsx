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
  const perUnit = Math.round(totalCost / Math.max(1, Number(qty) || 1));

  return (
    <Card title="HPP Calculator">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="c-material" label="Biaya kain/material" type="number" value={material} onChange={setMaterial} />
        <Field id="c-label" label="Biaya label" type="number" value={label} onChange={setLabel} />
        <Field id="c-hangtag" label="Biaya hangtag" type="number" value={hangtag} onChange={setHangtag} />
        <Field id="c-pack" label="Biaya packaging" type="number" value={packaging} onChange={setPackaging} />
        <Field id="c-other" label="Biaya lain" type="number" value={other} onChange={setOther} />
        <Field id="c-qty" label="Jumlah unit" type="number" value={qty} onChange={setQty} />
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <p className="rounded-[8px] border border-plum-100 bg-plum-50 px-3 py-2 text-sm">
          Total biaya: <strong>{formatRupiah(totalCost)}</strong>
        </p>
        <p className="rounded-[8px] border border-plum-100 bg-plum-50 px-3 py-2 text-sm">
          HPP per unit: <strong>{formatRupiah(perUnit)}</strong>
        </p>
      </div>
    </Card>
  );
}

/** Kalkulator harga jual dan margin berdasarkan HPP. */
export function PricingCalculator() {
  const [hpp, setHpp] = useState("0");
  const [margin, setMargin] = useState("50");

  const hppValue = Number(hpp) || 0;
  const marginValue = Math.min(95, Math.max(0, Number(margin) || 0));
  const price = Math.round(hppValue / (1 - marginValue / 100));
  const profit = price - hppValue;

  return (
    <Card title="Pricing Calculator">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="p-hpp" label="HPP per unit" type="number" value={hpp} onChange={setHpp} />
        <Field id="p-margin" label="Margin target (%)" type="number" value={margin} onChange={setMargin} hint="0 - 95%." />
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <p className="rounded-[8px] border border-plum-100 bg-plum-50 px-3 py-2 text-sm">
          Harga jual disarankan: <strong>{formatRupiah(price)}</strong>
        </p>
        <p className="rounded-[8px] border border-plum-100 bg-plum-50 px-3 py-2 text-sm">
          Laba per unit: <strong>{formatRupiah(profit)}</strong>
        </p>
      </div>
    </Card>
  );
}
