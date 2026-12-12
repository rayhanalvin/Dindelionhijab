import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";
import { errorResponse, ok } from "@/lib/api";
import { requireUser } from "@/lib/current-user";

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED = ["image/png", "image/jpeg", "image/webp", "image/jpg"];

/**
 * Unggah atau hapus foto profil pengguna (Bab 6 bagian S). Foto disimpan ke
 * Vercel Blob bila token tersedia, atau public/uploads untuk pengembangan.
 * Kolom User.image disinkronkan agar tampil pada navbar dan sidebar akun.
 */
export async function POST(request: Request) {
  try {
    const me = await requireUser();
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ ok: false, message: "Berkas wajib diunggah." }, { status: 400 });
    }
    if (!ALLOWED.includes(file.type)) {
      return NextResponse.json({ ok: false, message: "Format harus PNG, JPG, atau WebP." }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ ok: false, message: "Ukuran maksimal 5 MB." }, { status: 400 });
    }

    const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    const filename = `avatar-${Date.now()}-${randomUUID().slice(0, 8)}.${ext}`;

    let url: string;
    const token = process.env.BLOB_READ_WRITE_TOKEN;
    if (token) {
      const { put } = await import("@vercel/blob");
      const blob = await put(`avatars/${filename}`, file, {
        access: "public",
        token,
        contentType: file.type,
      });
      url = blob.url;
    } else {
      const dir = path.join(process.cwd(), "public", "uploads");
      await mkdir(dir, { recursive: true });
      const bytes = Buffer.from(await file.arrayBuffer());
      await writeFile(path.join(dir, filename), bytes);
      url = `/uploads/${filename}`;
    }

    await prisma.user.update({ where: { id: me.id }, data: { image: url } });
    return ok({ url });
  } catch (error) {
    return errorResponse(error);
  }
}

/** Hapus foto profil (kembali ke avatar inisial). */
export async function DELETE() {
  try {
    const me = await requireUser();
    await prisma.user.update({ where: { id: me.id }, data: { image: null } });
    return ok({});
  } catch (error) {
    return errorResponse(error);
  }
}
