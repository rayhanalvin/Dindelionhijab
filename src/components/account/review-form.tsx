"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { showToast } from "@/components/ui/toast";

export function ReviewForm({ orderItemId }: { orderItemId: string }) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (!body.trim()) {
      showToast("Tulis isi ulasan dulu.", "error");
      return;
    }
    setLoading(true);
    const res = await fetch("/api/account/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderItemId, rating, body, photos: [] }),
    });
    const data = (await res.json()) as { ok: boolean; message?: string };
    setLoading(false);
    if (!data.ok) {
      showToast(data.message ?? "Gagal mengirim ulasan.", "error");
      return;
    }
    setOpen(false);
    setBody("");
    setRating(5);
    showToast("Ulasan dikirim dan menunggu persetujuan admin.");
    window.location.reload();
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn btn-secondary">
        <Star aria-hidden="true" size={16} />
        Tulis Ulasan
      </button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Form Ulasan"
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} className="btn btn-ghost">Batal</button>
            <button type="button" onClick={submit} disabled={loading} className="btn btn-primary">
              {loading ? "Mengirim..." : "Kirim Ulasan"}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <fieldset>
            <legend className="label">Rating</legend>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" onClick={() => setRating(n)} aria-label={`Beri ${n} bintang`} aria-pressed={rating === n}>
                  <Star size={24} className={n <= rating ? "fill-plum-600 text-plum-600" : "text-mauve"} />
                </button>
              ))}
            </div>
          </fieldset>
          <div>
            <label htmlFor="ulasan" className="label">Ulasan</label>
            <textarea id="ulasan" value={body} onChange={(e) => setBody(e.target.value)} rows={4} className="field" placeholder="Ceritakan pengalamanmu memakai produk ini" />
          </div>
          <p className="text-xs text-cocoa-500">
            Ulasan hanya bisa dibuat untuk item pesanan Completed milikmu (verified purchase).
          </p>
        </div>
      </Dialog>
    </>
  );
}
