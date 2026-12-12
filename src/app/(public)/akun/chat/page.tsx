"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MessageCircle, Send } from "lucide-react";
import { useSession } from "@/lib/session";
import { showToast } from "@/components/ui/toast";

interface ChatMessage {
  id: string;
  senderRole: "PELANGGAN" | "ADMIN";
  body: string;
  createdAt: string;
  mine: boolean;
}

const POLL_MS = 5000;

/**
 * Halaman chat pelanggan dengan admin: satu kolom percakapan yang diperbarui
 * berkala. Hanya pelanggan yang sudah masuk (dijaga CustomerPage) yang bisa
 * mengirim pesan.
 */
export default function ChatPage() {
  const { user } = useSession();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const listRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/chat");
      const data = (await res.json()) as { ok: boolean; messages?: ChatMessage[] };
      if (data.ok) setMessages(data.messages ?? []);
    } catch {
      /* biarkan tampilan lama bila gagal memuat */
    }
  }, []);

  useEffect(() => {
    if (!user) return;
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
  }, [user]);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages]);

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
    <div className="card p-6">
      <div className="flex items-center gap-2">
        <MessageCircle aria-hidden="true" size={20} className="text-plum-600" />
        <h2 className="text-xl">Chat Admin</h2>
      </div>
      <p className="mt-1 text-sm text-cocoa-600">
        Tanya apa saja soal produk, pesanan, atau pengiriman. Kami balas di jam kerja.
      </p>

      <div
        ref={listRef}
        className="mt-4 h-[24rem] space-y-3 overflow-y-auto rounded-[10px] border border-plum-100 bg-cream-50 p-4"
      >
        {loading ? (
          <p className="py-6 text-center text-sm text-cocoa-500">Memuat pesan...</p>
        ) : messages.length === 0 ? (
          <p className="py-6 text-center text-sm text-cocoa-500">
            Belum ada pesan. Tulis pertanyaanmu tentang produk, pesanan, atau pengiriman.
          </p>
        ) : (
          messages.map((m) => (
            <div key={m.id} className={`flex ${m.mine ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[75%] rounded-[12px] px-3.5 py-2.5 text-sm ${
                  m.mine ? "bg-plum-600 text-cream" : "border border-plum-100 bg-white text-cocoa-700"
                }`}
              >
                <p className="mb-0.5 text-[10px] uppercase tracking-wide opacity-70">
                  {m.mine ? "Kamu" : "Admin"}
                </p>
                <p className="whitespace-pre-wrap break-words">{m.body}</p>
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
        className="mt-3 flex items-center gap-2"
      >
        <input
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Tulis pesan untuk admin..."
          aria-label="Tulis pesan"
          maxLength={1000}
          className="field flex-1"
        />
        <button type="submit" disabled={busy || !body.trim()} className="btn btn-primary disabled:opacity-50">
          <Send aria-hidden="true" size={16} />
          Kirim
        </button>
      </form>
    </div>
  );
}
