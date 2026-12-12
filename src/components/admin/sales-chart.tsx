"use client";

import { BarChart, Bar, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function SalesChart({ data }: { data?: { label: string; omzet: number; laba: number }[] }) {
  const series = data && data.length > 0 ? data : [{ label: "-", omzet: 0, laba: 0 }];
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={series} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#F3E3E9" vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#7A625A" }} axisLine={false} tickLine={false} />
          <YAxis
            tick={{ fontSize: 12, fill: "#7A625A" }}
            axisLine={false}
            tickLine={false}
            width={64}
            tickFormatter={(v: number) => `${Math.round(v / 1000)}rb`}
          />
          <Tooltip
            formatter={(value: number) => `Rp ${value.toLocaleString("id-ID")}`}
            contentStyle={{ borderRadius: 12, border: "1px solid #EBCBD7" }}
          />
          <Bar dataKey="omzet" name="Omzet" fill="#813A50" radius={[6, 6, 0, 0]} />
          <Bar dataKey="laba" name="Laba" fill="#B78D9F" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
