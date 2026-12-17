"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Paperclip, Send, Trash2, User as UserIcon } from "lucide-react";
import { showToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";

interface ConversationSummary {
  id: string;
  customer: { id: string; name: string; username: string | null; email: string };
  lastMessage: string;
  lastSenderRole: string | null;
  lastMessageAt: string;
  unread: number;
}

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
 * Panel chat admin: daftar percakapan pelanggan di kiri dan thread pesan di
 * kanan. Admin dapat membalas dan menghapus percakapan. Daftar dan thread
 * diperbarui berkala agar pesan baru muncul.
 */
export function AdminChat() {
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [activeCustomer, setActiveCustomer] = useState<ConversationSummary["customer"] | null>(null);
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [loadingThread, setLoadingThread] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  const loadConversations = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/chat");
      const data = (await res.json()) as { ok: boolean; items?: ConversationSummary[] };
      if (data.ok) setConversations(data.items ?? []);
    } catch {
      /* biarkan data lama */
    }
  }, []);

  const loadThread = useCallback(async (id: string) => {
    setLoadingThread(true);
    try {
      const res = await fetch(`/api/admin/chat?id=${id}`);
      const data = (await res.json()) as {
        ok: boolean;
        conversation?: { id: string; customer: ConversationSummary["customer"]; messages: ChatMessage[] };
      };
      if (data.ok && data.conversation) {
        setMessages(data.conversation.messages);
        setActiveCustomer(data.conversation.customer);
      }
    } catch {
      /* biarkan thread lama */
    } finally {
      setLoadingThread(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const poll = () => {
      fetch("/api/admin/chat")
        .then((res) => res.json())
        .then((data: { ok: boolean; items?: ConversationSummary[] }) => {
          if (active && data.ok) setConversations(data.items ?? []);
        })
        .catch(() => {});
    };
    poll();
    const timer = setInterval(poll, POLL_MS);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (!activeId) return;
    let active = true;
    const poll = () => {
      fetch(`/api/admin/chat?id=${activeId}`)
        .then((res) => res.json())
        .then(
          (data: {
            ok: boolean;
            conversation?: { id: string; customer: ConversationSummary["customer"]; messages: ChatMessage[] };
          }) => {
            if (active && data.ok && data.conversation) {
              setMessages(data.conversation.messages);
              setActiveCustomer(data.conversation.customer);
            }
          },
        )
        .catch(() => {})
        .finally(() => {
          if (active) setLoadingThread(false);
        });
    };
    poll();
    const timer = setInterval(poll, POLL_MS);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [activeId]);
  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages]);

  async function open(id: string) {
    setActiveId(id);
    setBody("");
    setLoadingThread(true);
    await loadThread(id);
    await loadConversations();
  }

  async function uploadMedia(file: File) {
    if (!activeId) return;
    setBusy(true);
    const form = new FormData();
    form.set("file", file);
    const upload = await fetch("/api/chat/media", { method: "POST", body: form });
    const uploaded = await upload.json() as { ok: boolean; url?: string; mediaType?: string; message?: string };
    if (!uploaded.ok || !uploaded.url) {
      setBusy(false);
      showToast(uploaded.message ?? "Gagal mengunggah media.", "error");
      return;
    }
    const res = await fetch("/api/admin/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversationId: activeId, body: "", mediaUrl: uploaded.url, mediaType: uploaded.mediaType }),
    });
    setBusy(false);
    const data = await res.json() as { ok: boolean; message?: string };
    if (!data.ok) {
      showToast(data.message ?? "Gagal mengirim media.", "error");
      return;
    }
    await loadThread(activeId);
  }

  async function send() {
    const text = body.trim();
    if (!text || !activeId) return;
    setBusy(true);
    const res = await fetch("/api/admin/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversationId: activeId, body: text }),
    });
    const data = (await res.json()) as { ok: boolean; message?: string };
    setBusy(false);
    if (!data.ok) {
      showToast(data.message ?? "Gagal mengirim balasan.", "error");
      return;
    }
    setBody("");
    await loadThread(activeId);
    await loadConversations();
  }

  async function remove(id: string, name: string) {
    if (!confirm(`Hapus percakapan dengan ${name}? Semua pesan akan hilang.`)) return;
    await fetch("/api/admin/chat", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversationId: id }),
    });
    showToast("Percakapan dihapus.");
    if (activeId === id) {
      setActiveId(null);
      setMessages([]);
      setActiveCustomer(null);
    }
    await loadConversations();
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
      <div className="card flex max-h-[34rem] flex-col p-0">
        <div className="border-b border-plum-100 px-4 py-3">
          <p className="text-sm font-medium text-cocoa-800">Percakapan</p>
          <p className="text-xs text-cocoa-500">{conversations.length} pelanggan</p>
        </div>
        <div className="flex-1 overflow-y-auto">
          {conversations.length === 0 ? (
            <p className="px-4 py-8 text-center text-xs text-cocoa-500">Belum ada percakapan.</p>
          ) : (
            <ul className="divide-y divide-plum-100">
              {conversations.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => void open(c.id)}
                    className={cn(
                      "flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-plum-50",
                      activeId === c.id && "bg-plum-50",
                    )}
                  >
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-plum-100 text-plum-700">
                      <UserIcon aria-hidden="true" size={16} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-medium text-cocoa-800">
                          {c.customer.username ?? c.customer.name}
                        </span>
                        {c.unread > 0 ? (
                          <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-plum-600 px-1 text-[10px] text-cream">
                            {c.unread > 99 ? "99+" : c.unread}
                          </span>
                        ) : null}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-cocoa-500">
                        {c.lastSenderRole === "ADMIN" ? "Kamu: " : ""}
                        {c.lastMessage || "Belum ada pesan"}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="card flex max-h-[34rem] flex-col p-0">
        {!activeId || !activeCustomer ? (
          <div className="flex flex-1 items-center justify-center p-8 text-center text-sm text-cocoa-500">
            Pilih percakapan di kiri untuk melihat dan membalas pesan.
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between gap-3 border-b border-plum-100 px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-cocoa-800">
                  {activeCustomer.username ?? activeCustomer.name}
                </p>
                <p className="truncate text-xs text-cocoa-500">{activeCustomer.email}</p>
              </div>
              <button
                type="button"
                onClick={() => void remove(activeId, activeCustomer.username ?? activeCustomer.name)}
                aria-label="Hapus percakapan"
                className="rounded-[6px] p-1.5 text-[#a83b3b] hover:bg-[#a83b3b]/5"
              >
                <Trash2 aria-hidden="true" size={16} />
              </button>
            </div>

            <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto p-4">
              {loadingThread && messages.length === 0 ? (
                <p className="py-4 text-center text-xs text-cocoa-500">Memuat pesan...</p>
              ) : messages.length === 0 ? (
                <p className="py-4 text-center text-xs text-cocoa-500">Belum ada pesan.</p>
              ) : (
                messages.map((m) => (
                  <div key={m.id} className={cn("flex", m.mine ? "justify-end" : "justify-start")}>
                    <div
                      className={cn(
                        "max-w-[75%] rounded-[12px] px-3.5 py-2.5 text-sm",
                        m.mine ? "bg-plum-600 text-cream" : "border border-plum-100 bg-plum-50 text-cocoa-700",
                      )}
                    >
                      {m.mediaUrl && m.mediaType === "IMAGE" ? <img src={m.mediaUrl} alt="Foto chat" className="mb-2 max-h-64 w-full rounded-[8px] object-cover" /> : null}
                      {m.mediaUrl && m.mediaType === "AUDIO" ? <audio controls src={m.mediaUrl} className="mb-2 w-full" /> : null}
                      {m.mediaUrl && m.mediaType === "VIDEO" ? <video controls src={m.mediaUrl} className="mb-2 max-h-64 w-full rounded-[8px]" /> : null}
                      {m.body ? <p className="whitespace-pre-wrap break-words">{m.body}</p> : null}
                      <p className={cn("mt-1 text-[10px]", m.mine ? "text-cream/70" : "text-cocoa-500")}>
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
                placeholder="Balas pelanggan..."
                aria-label="Balas pelanggan"
                maxLength={1000}
                className="field flex-1"
              />
              <button
                type="submit"
                disabled={busy || !body.trim()}
                className="btn btn-primary disabled:opacity-50"
              >
                <Send aria-hidden="true" size={16} />
                Kirim
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
