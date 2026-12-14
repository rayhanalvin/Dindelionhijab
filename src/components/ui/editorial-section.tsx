import type { ReactNode } from "react";
import { MediaFrame } from "@/components/ui/photo-placeholder";
import { cn } from "@/lib/cn";

/**
 * Bagian editorial berpasangan gambar + deskripsi dengan layout yang dapat
 * diatur admin (Bab 9). Mendukung posisi gambar kiri/kanan dan otomatis
 * bergantian berdasarkan urutan. Di ponsel, layout selalu vertikal (gambar di
 * atas, deskripsi di bawah) agar nyaman dibaca.
 */
export function EditorialSection({
  imageUrl,
  imageAlt,
  imageLabel,
  ratio = "wide",
  layout = "auto",
  index = 0,
  eyebrow,
  title,
  body,
  action,
  className,
}: {
  imageUrl: string;
  imageAlt: string;
  imageLabel?: string;
  ratio?: "square" | "portrait" | "wide";
  layout?: string;
  index?: number;
  eyebrow?: string;
  title: string;
  body: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  // Tentukan posisi gambar: layout eksplisit, atau bergantian bila "auto".
  const imageFirst =
    layout === "image-left" ? true : layout === "image-right" ? false : index % 2 === 0;

  return (
    <div className={cn("grid items-center gap-8 md:grid-cols-2", className)}>
      <div className={cn("md:order-none", imageFirst ? "md:order-1" : "md:order-2")}>
        <MediaFrame url={imageUrl} alt={imageAlt} label={imageLabel} ratio={ratio} />
      </div>
      <div className={imageFirst ? "md:order-2" : "md:order-1"}>
        {eyebrow ? (
          <p className="mb-2 text-xs font-medium tracking-[0.2em] text-mauve uppercase">{eyebrow}</p>
        ) : null}
        <h2 className="text-2xl md:text-3xl">{title}</h2>
        <div className="measure mt-3 text-sm leading-relaxed text-cocoa-600">{body}</div>
        {action ? <div className="mt-5">{action}</div> : null}
      </div>
    </div>
  );
}
