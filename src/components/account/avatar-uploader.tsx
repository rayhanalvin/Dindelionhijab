"use client";

import { useRef, useState } from "react";
import { Upload, Trash2 } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { showToast } from "@/components/ui/toast";
import { compressImageToDataUrl } from "@/lib/image-upload";
import { useSession } from "@/lib/session";

/**
 * Pengelola foto profil: unggah, ganti, dan hapus (Bab 6 bagian S).
 * Dipakai pada pengaturan akun pelanggan dan admin. Gambar dikompres di klien
 * lalu disimpan ke kolom User.image agar tetap tersimpan di Vercel. Setelah
 * berhasil, sesi disegarkan agar foto langsung tampil pada navbar dan sidebar.
 */
export function AvatarUploader() {
  const { user, update } = useSession();
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<string | null>(user?.image ?? null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function upload(file: File) {
    setBusy(true);
    try {
      const { dataUrl } = await compressImageToDataUrl(file, { maxSize: 512, quality: 0.85 });
      const res = await fetch("/api/account/avatar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dataUrl }),
      });
      const data = (await res.json()) as { ok: boolean; url?: string; message?: string };
      if (!data.ok || !data.url) {
        showToast(data.message ?? "Gagal mengunggah foto.", "error");
        return;
      }
      setPreview(data.url);
      await update();
      showToast("Foto profil diperbarui.");
    } catch {
      showToast("Gagal memproses gambar. Coba gambar lain.", "error");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function remove() {
    setBusy(true);
    const res = await fetch("/api/account/avatar", { method: "DELETE" });
    const data = (await res.json()) as { ok: boolean; message?: string };
    setBusy(false);
    if (!data.ok) {
      showToast(data.message ?? "Gagal menghapus foto.", "error");
      return;
    }
    setPreview(null);
    await update();
    showToast("Foto profil dihapus.");
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      <Avatar src={preview} name={user?.name} username={user?.username} size={72} />
      <div className="space-y-2">
        <div className="flex flex-wrap gap-2">
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void upload(file);
            }}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={busy}
            className="btn btn-secondary inline-flex items-center gap-2"
          >
            <Upload aria-hidden="true" size={16} />
            {busy ? "Memproses..." : preview ? "Ganti foto" : "Unggah foto"}
          </button>
          {preview ? (
            <button
              type="button"
              onClick={remove}
              disabled={busy}
              className="btn btn-ghost inline-flex items-center gap-2 text-[#a83b3b]"
            >
              <Trash2 aria-hidden="true" size={16} />
              Hapus
            </button>
          ) : null}
        </div>
        <p className="text-xs text-cocoa-500">
          PNG, JPG, atau WebP maksimal 5 MB. Bila belum ada foto, tampil inisial username.
        </p>
      </div>
    </div>
  );
}
