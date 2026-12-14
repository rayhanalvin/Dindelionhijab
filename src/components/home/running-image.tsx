import Image from "next/image";

export interface RunningImageItem {
  id: string;
  imageUrl: string;
  altText: string;
  speedSec: number;
}

/**
 * Running image: deretan gambar bergerak horizontal, otomatis, terus-menerus,
 * dan berulang tanpa jeda. Tanpa teks. Responsif untuk desktop, tablet, mobile.
 * Kecepatan dan urutan diatur admin lewat Kelola Website.
 */
export function RunningImage({ images }: { images: RunningImageItem[] }) {
  if (images.length === 0) return null;
  const speed = images[0]?.speedSec && images[0].speedSec > 0 ? images[0].speedSec : 30;
  // Gandakan deret agar loop mulus walau jumlah gambar sedikit.
  const loop = [...images, ...images];

  return (
    <section aria-label="Galeri gambar Dindelion Hijab" className="overflow-hidden bg-cream py-8">
      <div className="marquee" style={{ ["--marquee-duration" as string]: `${speed}s` }}>
        <ul className="marquee-track flex w-max items-center gap-4">
          {loop.map((item, index) => (
            <li key={`${item.id}-${index}`} className="shrink-0">
              <div className="relative h-40 w-40 overflow-hidden rounded-[12px] border border-plum-100 bg-rose-blush sm:h-52 sm:w-52 md:h-60 md:w-60">
                {item.imageUrl ? (
                  item.imageUrl.startsWith("data:") ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.imageUrl}
                      alt={item.altText || "Foto Dindelion Hijab"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Image
                      src={item.imageUrl}
                      alt={item.altText || "Foto Dindelion Hijab"}
                      fill
                      sizes="(max-width: 640px) 160px, (max-width: 768px) 208px, 240px"
                      className="object-cover"
                    />
                  )
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs font-medium tracking-wide text-plum-700 uppercase">
                    Foto belum tersedia
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
