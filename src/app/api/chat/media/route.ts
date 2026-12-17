import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { requireUser } from "@/lib/current-user";

const MAX_BYTES = 20 * 1024 * 1024;

export async function POST(request: Request) {
  try {
    await requireUser();
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ ok: false, message: "Pilih foto, audio, atau video." }, { status: 400 });
    }
    if (!/^image\/(png|jpeg|webp)|^audio\/|^video\/(mp4|webm|ogg)/.test(file.type)) {
      return NextResponse.json({ ok: false, message: "Format media tidak didukung." }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ ok: false, message: "Ukuran maksimal media 20 MB." }, { status: 400 });
    }

    const ext = file.type.includes("png") ? "png" : file.type.includes("jpeg") ? "jpg" : file.type.includes("webp") ? "webp" : file.type.includes("mpeg") ? "mp3" : file.type.includes("mp4") ? "mp4" : file.type.includes("webm") ? "webm" : "ogg";
    const filename = `chat-${Date.now()}-${randomUUID().slice(0, 8)}.${ext}`;
    const token = process.env.BLOB_READ_WRITE_TOKEN;
    if (token) {
      const { put } = await import("@vercel/blob");
      const blob = await put(`chat/${filename}`, file, { access: "public", token, contentType: file.type });
      return NextResponse.json({ ok: true, url: blob.url, mediaType: file.type });
    }
    const dir = path.join(process.cwd(), "public", "uploads");
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, filename), Buffer.from(await file.arrayBuffer()));
    return NextResponse.json({ ok: true, url: `/uploads/${filename}`, mediaType: file.type });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ ok: false, message: "Masuk dulu untuk mengirim media." }, { status: 401 });
    }
    return NextResponse.json({ ok: false, message: "Media gagal diunggah." }, { status: 500 });
  }
}
