import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * Menyajikan foto profil pengguna (Bab 6 bagian S, Bab 8). Foto disimpan di
 * kolom User.image sebagai data URL (tersimpan di database) atau URL Vercel
 * Blob. Endpoint ini memungkinkan sesi hanya menyimpan penanda kecil, sehingga
 * cookie JWT tetap ramping, dan foto selalu terbaru tanpa tersimpan di cookie.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ userId: string }> },
) {
  const { userId } = await params;
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { image: true },
  });
  const image = user?.image ?? null;
  if (!image) {
    return new NextResponse(null, { status: 404 });
  }

  // URL objektif (mis. Vercel Blob): alihkan ke sumber aslinya.
  if (!image.startsWith("data:")) {
    return NextResponse.redirect(image, 307);
  }

  // Data URL: kembalikan byte gambar dengan tipe yang sesuai.
  const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(image);
  if (!match) {
    return new NextResponse(null, { status: 404 });
  }
  const mime = match[1];
  const buffer = Buffer.from(match[2], "base64");
  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": mime,
      "Cache-Control": "public, max-age=60, must-revalidate",
    },
  });
}
