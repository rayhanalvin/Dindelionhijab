import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { errorResponse, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/current-user";

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED = ["image/png", "image/jpeg", "image/webp", "image/jpg"];
const MAX_DATA_URL_LENGTH = 900_000; // ~900 KB data URL terkompresi

/**
 * Upload gambar (foto produk, banner, konten). Mendukung dua jalur:
 * (1) data URL terkompresi dari klien (disimpan langsung di kolom URL terkait,
 * tersimpan permanen di database sehingga aman di Vercel tanpa object storage);
 * (2) berkas mentah ke Vercel Blob bila token tersedia, atau public/uploads
 * untuk pengembangan lokal (Bab 10, penyimpanan objek).
 */
export async function POST(request: Request) {
  try {
    await requireAdmin();
    const contentType = request.headers.get("content-type") ?? "";

    // Jalur 1: JSON berisi data URL terkompresi dari klien.
    if (contentType.includes("application/json")) {
      const { dataUrl } = (await request.json()) as { dataUrl?: string };
      if (!dataUrl || !dataUrl.startsWith("data:image/")) {
        return NextResponse.json({ ok: false, message: "Data gambar tidak valid." }, { status: 400 });
      }
      if (dataUrl.length > MAX_DATA_URL_LENGTH) {
        return NextResponse.json(
          { ok: false, message: "Ukuran gambar terlalu besar setelah kompresi. Pilih gambar lain." },
          { status: 400 },
        );
      }
      return ok({ url: dataUrl });
    }

    // Jalur 2: multipart berkas mentah.
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ ok: false, message: "Berkas wajib diunggah." }, { status: 400 });
    }
    if (!ALLOWED.includes(file.type)) {
      return NextResponse.json(
        { ok: false, message: "Format harus PNG, JPG, atau WebP." },
        { status: 400 },
      );
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ ok: false, message: "Ukuran maksimal 5 MB." }, { status: 400 });
    }

    const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    const filename = `produk-${Date.now()}-${randomUUID().slice(0, 8)}.${ext}`;

    const token = process.env.BLOB_READ_WRITE_TOKEN;
    if (token) {
      const { put } = await import("@vercel/blob");
      const blob = await put(`uploads/${filename}`, file, {
        access: "public",
        token,
        contentType: file.type,
      });
      return ok({ url: blob.url });
    }

    // Fallback lokal untuk pengembangan (folder public/uploads).
    const dir = path.join(process.cwd(), "public", "uploads");
    await mkdir(dir, { recursive: true });
    const bytes = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(dir, filename), bytes);
    return ok({ url: `/uploads/${filename}` });
  } catch (error) {
    return errorResponse(error);
  }
}
