import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { errorResponse, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/current-user";

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED = ["image/png", "image/jpeg", "image/webp", "image/jpg"];

/**
 * Upload gambar (foto produk, banner, konten). Bila BLOB_READ_WRITE_TOKEN
 * tersedia, file disimpan ke Vercel Blob. Bila tidak, disimpan ke public/uploads
 * agar pengembangan lokal tetap berjalan (Bab 10, penyimpanan objek).
 */
export async function POST(request: Request) {
  try {
    await requireAdmin();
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
