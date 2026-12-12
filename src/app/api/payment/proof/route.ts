import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { errorResponse, ok } from "@/lib/api";
import { requireUser } from "@/lib/current-user";

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED = ["image/png", "image/jpeg", "image/webp", "image/jpg"];

/**
 * Unggah bukti transfer manual dari pelanggan (Bab 6 bagian C).
 * Pelanggan yang sudah masuk dapat mengunggah bukti; file disimpan acak dan
 * jenis/ukurannya diperiksa di server (Bab 8). Bila BLOB_READ_WRITE_TOKEN ada,
 * file masuk Vercel Blob; bila tidak, ke public/uploads untuk pengembangan.
 * Tidak memakai endpoint admin agar pelanggan dapat mengunggah bukti sendiri.
 */
export async function POST(request: Request) {
  try {
    await requireUser();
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
    const filename = `bukti-${Date.now()}-${randomUUID().slice(0, 8)}.${ext}`;

    const token = process.env.BLOB_READ_WRITE_TOKEN;
    if (token) {
      const { put } = await import("@vercel/blob");
      const blob = await put(`payments/${filename}`, file, {
        access: "public",
        token,
        contentType: file.type,
      });
      return ok({ url: blob.url });
    }

    const dir = path.join(process.cwd(), "public", "uploads");
    await mkdir(dir, { recursive: true });
    const bytes = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(dir, filename), bytes);
    return ok({ url: `/uploads/${filename}` });
  } catch (error) {
    return errorResponse(error);
  }
}
