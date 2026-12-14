import Image from "next/image";

/**
 * Avatar pengguna: menampilkan foto profil bila ada, atau inisial username
 * sebagai avatar bawaan (Bab 6 bagian S). Ukuran diatur lewat prop `size`.
 */
export function Avatar({
  src,
  name,
  username,
  size = 32,
  className,
}: {
  src?: string | null;
  name?: string | null;
  username?: string | null;
  size?: number;
  className?: string;
}) {
  const initials = (username ?? name ?? "?")
    .replace(/[^a-zA-Z0-9]/g, "")
    .slice(0, 2)
    .toUpperCase() || "?";

  const style = { width: size, height: size };

  if (src && src.startsWith("data:")) {
    // Data URL dari database: render langsung tanpa optimizer gambar.
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={`Foto profil ${username ?? name ?? "pengguna"}`}
        width={size}
        height={size}
        style={style}
        className={`shrink-0 rounded-full object-cover ${className ?? ""}`}
      />
    );
  }

  if (src) {
    return (
      <Image
        src={src}
        alt={`Foto profil ${username ?? name ?? "pengguna"}`}
        width={size}
        height={size}
        style={style}
        className={`shrink-0 rounded-full object-cover ${className ?? ""}`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      style={{ ...style, fontSize: Math.max(11, Math.round(size * 0.4)) }}
      className={`flex shrink-0 items-center justify-center rounded-full bg-plum-200 font-medium text-plum-800 ${className ?? ""}`}
    >
      {initials}
    </span>
  );
}
