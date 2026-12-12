"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Bell, CheckCheck, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/session";
import { showToast } from "@/components/ui/toast";

export interface AppNotification {
  id: string;
  type: string;
  title: string;
  body: string;
  readAt: string | null;
  createdAt?: string;
}

/**
 * Ikon lonceng notifikasi yang berfungsi nyata: indikator belum dibaca, detail,
 * tandai sudah dibaca, dan hapus (satu atau semua). Dipakai di header admin dan
 * pelanggan. Mengambil data sendiri dari /api/notifications.
 */
export function NotificationBell({
  notifications: initial,
}: {
  notifications?: AppNotification[];
}) {
  const router = useRouter();
  const { user } = useSession();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [items, setItems] = useState<AppNotification[]>(initial ?? []);
  const ref = useRef<HTMLDivElement>(null);
  const unread = items.filter((n) => !n.readAt).length;

  // Ambil notifikasi sendiri agar lonceng bekerja di mana pun (admin & pelanggan).
  const load = useCallback(async () => {
    if (!user) {
      setItems([]);
      return;
    }
    try {
      const res = await fetch("/api/notifications");
      const data = (await res.json()) as { ok: boolean; items?: AppNotification[] };
      if (data.ok) setItems(data.items ?? []);
    } catch {
      /* biarkan data lama tampil bila permintaan gagal */
    }
  }, [user]);

  useEffect(() => {
    if (initial && initial.length > 0) return;
    if (!user) return;
    let active = true;
    fetch("/api/notifications")
      .then((res) => res.json())
      .then((data: { ok: boolean; items?: AppNotification[] }) => {
        if (active && data.ok) setItems(data.items ?? []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user, initial]);

  useEffect(() => {
    if (!open) return;
    const onClick = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  async function toggleOpen() {
    const next = !open;
    setOpen(next);
    if (next) await load();
  }

  async function markAll() {
    setBusy(true);
    await fetch("/api/notifications", { method: "POST" });
    setBusy(false);
    setItems((prev) => prev.map((n) => ({ ...n, readAt: n.readAt ?? new Date().toISOString() })));
    router.refresh();
  }

  async function removeOne(id: string) {
    setItems((prev) => prev.filter((n) => n.id !== id));
    await fetch("/api/notifications", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    router.refresh();
  }

  async function removeAll() {
    setBusy(true);
    await fetch("/api/notifications", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    setItems([]);
    setBusy(false);
    showToast("Semua notifikasi dihapus.");
    router.refresh();
  }

  if (!user) return null;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={toggleOpen}
        aria-label={`Notifikasi, ${unread} belum dibaca`}
        aria-expanded={open}
        className="relative rounded-[8px] p-2 text-cocoa-600 transition-colors hover:bg-plum-50"
      >
        <Bell aria-hidden="true" size={20} />
        {unread > 0 ? (
          <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-plum-600 px-1 text-[10px] text-cream">
            {unread > 99 ? "99+" : unread}
          </span>
        ) : null}
      </button>
      {open ? (
        <div role="dialog" aria-label="Notifikasi" className="card absolute top-full right-0 z-40 mt-2 w-80 p-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-sm font-medium">Notifikasi</p>
            <div className="flex items-center gap-2">
              {unread > 0 ? (
                <button
                  type="button"
                  onClick={markAll}
                  disabled={busy}
                  className="flex items-center gap-1 text-xs text-plum-700 hover:underline disabled:opacity-50"
                >
                  <CheckCheck aria-hidden="true" size={14} />
                  Tandai dibaca
                </button>
              ) : null}
              {items.length > 0 ? (
                <button
                  type="button"
                  onClick={removeAll}
                  disabled={busy}
                  className="flex items-center gap-1 text-xs text-[#a83b3b] hover:underline disabled:opacity-50"
                >
                  <Trash2 aria-hidden="true" size={14} />
                  Hapus semua
                </button>
              ) : null}
            </div>
          </div>
          {items.length === 0 ? (
            <p className="px-1 py-4 text-center text-xs text-cocoa-500">Belum ada notifikasi.</p>
          ) : (
            <ul className="max-h-96 space-y-2 overflow-auto">
              {items.map((n) => (
                <li
                  key={n.id}
                  className={`relative rounded-[8px] border p-2.5 pr-8 text-xs ${
                    n.readAt ? "border-plum-100" : "border-plum-300 bg-plum-50"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => removeOne(n.id)}
                    aria-label="Hapus notifikasi ini"
                    className="absolute top-1.5 right-1.5 rounded-[6px] p-1 text-cocoa-500 transition-colors hover:bg-[#a83b3b]/10 hover:text-[#a83b3b]"
                  >
                    <X aria-hidden="true" size={14} />
                  </button>
                  <p className="font-medium text-cocoa-800">{n.title}</p>
                  <p className="mt-0.5 text-cocoa-600">{n.body}</p>
                  {n.createdAt ? (
                    <p className="mt-1 text-[10px] text-cocoa-500">
                      {new Date(n.createdAt).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}
