/**
 * Kompresi gambar di sisi klien sebelum diunggah. Gambar diperkecil dan
 * dikonversi ke data URL agar dapat disimpan langsung ke database tanpa
 * bergantung pada filesystem server (yang bersifat sementara di Vercel).
 * Dipakai untuk foto profil, foto produk, dan gambar konten (Bab 8, Bab 10).
 */
export async function compressImageToDataUrl(
  file: File,
  options: { maxSize?: number; quality?: number } = {},
): Promise<{ dataUrl: string; width: number; height: number }> {
  const maxSize = options.maxSize ?? 640;
  const quality = options.quality ?? 0.82;

  const dataUrl = await readFileAsDataUrl(file);
  const img = await loadImage(dataUrl);

  let { width, height } = img;
  const scale = Math.min(1, maxSize / Math.max(width, height));
  width = Math.max(1, Math.round(width * scale));
  height = Math.max(1, Math.round(height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return { dataUrl, width: img.width, height: img.height };

  ctx.drawImage(img, 0, 0, width, height);
  // Selalu keluarkan JPEG agar ukuran file kecil dan konsisten.
  const compressed = canvas.toDataURL("image/jpeg", quality);
  return { dataUrl: compressed, width, height };
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Gagal membaca berkas."));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Gagal memuat gambar."));
    img.src = src;
  });
}
