"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MessageCircle, Paperclip, Send, X } from "lucide-react";
import { useSession } from "@/lib/session";
import { showToast } from "@/components/ui/toast";

interface ChatMessage {
  id: string;
  senderRole: "PELANGGAN" | "ADMIN";
  body: string;
  mediaType: string;
  mediaUrl: string;
  createdAt: string;
  mine: boolean;
}

const POLL_MS = 5000;

/**
 * Widget chat pelanggan-admin di navbar. Pelanggan harus masuk dulu untuk
 * memakai chat; bila belum masuk, ditampilkan ajakan masuk. Pesan diperbarui
 * berkala agar balasan admin muncul tanpa memuat ulang halaman.
 */
export function ChatWidget() {
  const { user } = useSession();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    if (!user) return;
    try {
      const res = await fetch("/api/chat");
      const data = (await res.json()) as { ok: boolean; messages?: ChatMessage[] };
      if (data.ok) setMessages(data.messages ?? []);
    } catch {
      /* biarkan pesan lama tampil bila gagal memuat */
    }
  }, [user]);

  useEffect(() => {
    if (!open || !user) return;
    let active = true;
    const poll = () => {
      fetch("/api/chat")
        .then((res) => res.json())
        .then((data: { ok: boolean; messages?: ChatMessage[] }) => {
          if (active && data.ok) setMessages(data.messages ?? []);
        })
        .catch(() => {})
        .finally(() => {
          if (active) setLoading(false);
        });
    };
    poll();
    const timer = setInterval(poll, POLL_MS);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [open, user]);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages]);

  async function uploadMedia(file: File) {
    setBusy(true);
    const form = new FormData();
    form.set("file", file);
    const res = await fetch("/api/chat/media", { method: "POST", body: form });
    const data = await res.json() as { ok: boolean; url?: string; mediaType?: string; message?: string };
    if (!data.ok || !data.url) {
      setBusy(false);
      showToast(data.message ?? "Gagal mengunggah media.", "error");
      return;
    }
    const sendRes = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: "", mediaUrl: data.url, mediaType: data.mediaType }),
    });
    setBusy(false);
    const sent = await sendRes.json() as { ok: boolean; message?: string };
    if (!sent.ok) {
      showToast(sent.message ?? "Gagal mengirim media.", "error");
      return;
    }
    await load();
  }

  async function send() {
    const text = body.trim();
    if (!text) return;
    setBusy(true);
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: text }),
    });
    const data = (await res.json()) as { ok: boolean; message?: string };
    setBusy(false);
    if (!data.ok) {
      showToast(data.message ?? "Gagal mengirim pesan.", "error");
      return;
    }
    setBody("");
    await load();
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Chat dengan admin"
        aria-expanded={open}
        className="rounded-[8px] p-2 text-cocoa-600 transition-colors hover:bg-plum-50"
      >
        <MessageCircle aria-hidden="true" size={20} />
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="Chat dengan admin"
          className="card absolute top-full right-0 z-40 mt-2 flex h-[26rem] w-[22rem] max-w-[calc(100vw-2rem)] flex-col p-0"
        >
          <div className="flex items-center justify-between border-b border-plum-100 px-4 py-3">
            <div>
              <p className="text-sm font-medium text-cocoa-800">Chat Admin</p>
              <p className="text-xs text-cocoa-500">Kami balas di jam kerja, ya.</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Tutup chat"
              className="rounded-[8px] p-1 text-cocoa-500 transition-colors hover:bg-plum-50"
            >
              <X aria-hidden="true" size={18} />
            </button>
          </div>

          {!user ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
              <MessageCircle aria-hidden="true" size={28} className="text-plum-600" />
              <p className="text-sm text-cocoa-600">
                Masuk dulu untuk bertanya ke admin lewat chat.
              </p>
              <Link href="/login" className="btn btn-primary">
                Masuk
              </Link>
            </div>
          ) : (
            <>
              <div ref={listRef} className="flex-1 space-y-2 overflow-y-auto p-3">
                {loading ? (
                  <p className="py-4 text-center text-xs text-cocoa-500">Memuat pesan...</p>
                ) : messages.length === 0 ? (
                  <p className="py-4 text-center text-xs text-cocoa-500">
                    Belum ada pesan. Tulis pertanyaanmu, ya.
                  </p>
                ) : (
                  messages.map((m) => (
                    <div key={m.id} className={`flex ${m.mine ? "justify-end" : "justify-start"}`}>
                      <div
                        className={`max-w-[80%] rounded-[10px] px-3 py-2 text-sm ${
                          m.mine
                            ? "bg-plum-600 text-cream"
                            : "border border-plum-100 bg-plum-50 text-cocoa-700"
                        }`}
                      >
                        {m.mediaUrl && m.mediaType === "IMAGE" ? <img src={m.mediaUrl} alt="Foto chat" className="mb-2 max-h-64 w-full rounded-[8px] object-cover" /> : null}
                        {m.mediaUrl && m.mediaType === "AUDIO" ? <audio controls src={m.mediaUrl} className="mb-2 w-full" /> : null}
                        {m.mediaUrl && m.mediaType === "VIDEO" ? <video controls src={m.mediaUrl} className="mb-2 max-h-64 w-full rounded-[8px]" /> : null}
                        {m.body ? <p className="whitespace-pre-wrap break-words">{m.body}</p> : null}
                        <p className={`mt-1 text-[10px] ${m.mine ? "text-cream/70" : "text-cocoa-500"}`}>
                          {new Date(m.createdAt).toLocaleString("id-ID", {
                            timeZone: "Asia/Jakarta",
                            hour: "2-digit",
                            minute: "2-digit",
                            day: "2-digit",
                            month: "short",
                          })}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void send();
                }}
                className="flex items-center gap-2 border-t border-plum-100 p-2"
              >
                <label className="btn btn-secondary px-3 cursor-pointer" aria-label="Unggah media">
                  <Paperclip aria-hidden="true" size={16} />
                  <input type="file" accept="image/*,audio/*,video/*" className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) void uploadMedia(file); event.currentTarget.value = ""; }} />
                </label>
                <input
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Tulis pesan..."
                  aria-label="Tulis pesan"
                  maxLength={1000}
                  className="field flex-1"
                />
                <button
                  type="submit"
                  disabled={busy || !body.trim()}
                  aria-label="Kirim pesan"
                  className="btn btn-primary px-3 disabled:opacity-50"
                >
                  <Send aria-hidden="true" size={16} />
                </button>
              </form>
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}
