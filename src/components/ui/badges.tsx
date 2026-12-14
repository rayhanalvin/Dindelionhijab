import { Star } from "lucide-react";

export function RatingStars({
  value,
  count,
  size = 14,
}: {
  value: number;
  count?: number;
  size?: number;
}) {
  return (
    <span className="inline-flex items-center gap-1">
      <span className="inline-flex" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star
            key={i}
            size={size}
            className={i <= Math.round(value) ? "fill-plum-600 text-plum-600" : "text-mauve"}
          />
        ))}
      </span>
      <span className="text-xs text-cocoa-500">
        {value.toFixed(1)}
        {typeof count === "number" ? ` (${count} ulasan)` : ""}
      </span>
    </span>
  );
}

export function StatusBadge({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: "neutral" | "success" | "warning" | "error" | "brand";
}) {
  const toneClass = {
    neutral: "bg-cocoa-50 text-cocoa-600 border-cocoa-300",
    success: "bg-[#5f7d55]/10 text-[#4c6544] border-[#5f7d55]/30",
    warning: "bg-[#c08a2e]/10 text-[#8a621f] border-[#c08a2e]/30",
    error: "bg-[#a83b3b]/10 text-[#8a3131] border-[#a83b3b]/30",
    brand: "bg-plum-50 text-plum-700 border-plum-200",
  }[tone];
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${toneClass}`}
    >
      {label}
    </span>
  );
}

/**
 * Penanda data contoh/simulasi. Dipakai agar admin dapat membedakan data uji
 * dari data bisnis aktual. Data bertanda ini tidak dihitung di laporan keuangan.
 */
export function DemoBadge({ className = "" }: { className?: string }) {
  return (
    <span
      title="Data contoh untuk latihan. Tidak dihitung di laporan keuangan aktual."
      className={`inline-flex items-center gap-1 rounded-full border border-[#c08a2e]/40 bg-[#c08a2e]/10 px-2 py-0.5 text-[10px] font-medium tracking-wide text-[#8a621f] uppercase ${className}`}
    >
      Contoh
    </span>
  );
}
