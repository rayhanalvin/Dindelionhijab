"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, Settings, LogOut } from "lucide-react";
import { useSession } from "@/lib/session";
import { Avatar } from "@/components/ui/avatar";
import { showToast } from "@/components/ui/toast";

/**
 * Dropdown akun bersama untuk navbar pelanggan dan header admin.
 * Berisi Pengaturan dan Logout. Logout mengarahkan ke Home sebagai pengunjung.
 */
export function AccountMenu({
  settingsHref,
  align = "right",
  compact = false,
}: {
  settingsHref: string;
  align?: "right" | "left";
  compact?: boolean;
}) {
  const { user, logout } = useSession();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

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

  if (!user) return null;

  const displayName = user.username ?? user.name ?? "Akun";

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className={`flex items-center gap-1.5 rounded-[8px] py-2 pr-2 text-sm text-cocoa-700 transition-colors hover:bg-plum-50 ${
          compact ? "pl-2" : "pl-3"
        }`}
      >
        <Avatar src={user.image} name={user.name} username={user.username} size={28} />
        <span className="hidden max-w-[10rem] truncate font-medium sm:inline">{displayName}</span>
        <ChevronDown aria-hidden="true" size={14} className={open ? "rotate-180 transition-transform" : "transition-transform"} />
      </button>

      {open ? (
        <div
          role="menu"
          aria-label="Menu akun"
          className={`card absolute z-40 mt-2 w-56 p-1.5 ${align === "right" ? "right-0" : "left-0"}`}
        >
          <div className="flex items-center gap-3 border-b border-plum-100 px-3 py-2">
            <Avatar src={user.image} name={user.name} username={user.username} size={36} />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-cocoa-800">{displayName}</p>
              <p className="truncate text-xs text-cocoa-500">{user.email}</p>
            </div>
          </div>
          <Link
            href={settingsHref}
            role="menuitem"
            onClick={() => setOpen(false)}
            className="mt-1 flex items-center gap-2 rounded-[8px] px-3 py-2 text-sm text-cocoa-700 transition-colors hover:bg-plum-50"
          >
            <Settings aria-hidden="true" size={16} />
            Pengaturan
          </Link>
          <button
            type="button"
            role="menuitem"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              setOpen(false);
              await logout();
              showToast("Kamu sudah keluar.");
              router.push("/");
              router.refresh();
              setBusy(false);
            }}
            className="flex w-full items-center gap-2 rounded-[8px] px-3 py-2 text-left text-sm text-[#a83b3b] transition-colors hover:bg-[#a83b3b]/5 disabled:opacity-50"
          >
            <LogOut aria-hidden="true" size={16} />
            Logout
          </button>
        </div>
      ) : null}
    </div>
  );
}
