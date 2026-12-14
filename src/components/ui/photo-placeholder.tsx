import { ImageIcon } from "lucide-react";
import Image from "next/image";

/**
 * Placeholder resmi untuk gambar yang belum diterima dari user.
 * Dilarang memakai foto stok (Bab 4). Latar Rose Blush dengan label "Foto produk".
 */
export function PhotoPlaceholder({
  label = "Foto produk",
  ratio = "square",
  className = "",
}: {
  label?: string;
  ratio?: "square" | "portrait" | "wide";
  className?: string;
}) {
  const ratioClass =
    ratio === "portrait"
      ? "aspect-[4/5]"
      : ratio === "wide"
        ? "aspect-[16/9]"
        : "aspect-square";

  return (
    <div
      role="img"
      aria-label={`${label} belum tersedia`}
      className={`flex ${ratioClass} w-full flex-col items-center justify-center gap-2 rounded-[12px] bg-rose-blush text-plum-700 ${className}`}
    >
      <ImageIcon aria-hidden="true" size={28} />
      <span className="text-xs font-medium tracking-wide uppercase">{label}</span>
    </div>
  );
}

export function MediaFrame({
  url,
  alt,
  ratio = "square",
  label = "Foto produk",
  className = "",
}: {
  url: string;
  alt: string;
  ratio?: "square" | "portrait" | "wide";
  label?: string;
  className?: string;
}) {
  if (!url) {
    return <PhotoPlaceholder label={label} ratio={ratio} className={className} />;
  }
  const ratioClass =
    ratio === "portrait"
      ? "aspect-[4/5]"
      : ratio === "wide"
        ? "aspect-[16/9]"
        : "aspect-square";
  return (
    <div className={`relative ${ratioClass} w-full overflow-hidden rounded-[12px] ${className}`}>
      {url.startsWith("data:") ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt={alt} className="h-full w-full object-cover" />
      ) : (
        <Image
          src={url}
          alt={alt}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover"
        />
      )}
    </div>
  );
}
