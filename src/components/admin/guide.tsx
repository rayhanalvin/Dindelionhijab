import type { ReactNode } from "react";
import { Info } from "lucide-react";

/**
 * Petunjuk pengelolaan untuk admin (Bab 9): menjelaskan fungsi form, cara
 * penggunaan, dan dampaknya terhadap halaman publik, sehingga admin memahami
 * setiap fitur. Dipakai pada halaman dan form admin.
 */
export function Guide({
  title,
  children,
  tone = "info",
}: {
  title?: string;
  children: ReactNode;
  tone?: "info" | "warning";
}) {
  const toneClass =
    tone === "warning"
      ? "border-[#c08a2e]/30 bg-[#c08a2e]/5 text-[#8a621f]"
      : "border-plum-200 bg-plum-50 text-cocoa-600";
  return (
    <div className={`mb-4 rounded-[12px] border p-4 text-sm ${toneClass}`}>
      <p className="flex items-center gap-2 font-medium">
        <Info aria-hidden="true" size={16} />
        {title ?? "Petunjuk pengelolaan"}
      </p>
      <div className="mt-2 space-y-1 text-cocoa-600 [&_ul]:list-disc [&_ul]:pl-5">{children}</div>
    </div>
  );
}

/** Label kecil untuk menandai field wajib atau opsional. */
export function FieldLabel({
  text,
  required,
}: {
  text: string;
  required?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-1 text-xs">
      {text}
      <span className={required ? "text-[#a83b3b]" : "text-cocoa-500"}>
        {required ? "(wajib)" : "(opsional)"}
      </span>
    </span>
  );
}
