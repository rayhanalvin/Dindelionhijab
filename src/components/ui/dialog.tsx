"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";

/**
 * Dialog/modal responsif. Tinggi dibatasi sekitar 90% viewport dengan area isi
 * yang dapat digulir vertical, sehingga judul dan tombol tetap terjangkau dan
 * modal tidak terpotong pada desktop, tablet, maupun ponsel (Bab 9).
 */
export function Dialog({
  open,
  onClose,
  title,
  children,
  footer,
  size = "md",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);

  // Simpan callback terbaru di ref agar efek di bawah tidak perlu bergantung
  // padanya. Bila efek bergantung pada onClose (fungsi baru tiap render),
  // fokus panel akan diambil ulang tiap kali pengguna mengetik sehingga input
  // hanya menerima satu huruf.
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCloseRef.current();
    };
    document.addEventListener("keydown", onKey);
    // Fokuskan panel hanya sekali saat dialog dibuka.
    panelRef.current?.focus();
    // Cegah gulir latar saat dialog terbuka.
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  const maxWidth = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
  }[size];

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <button
        type="button"
        aria-label="Tutup dialog"
        onClick={onClose}
        className="absolute inset-0 bg-cocoa-800/40"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={`card relative z-10 flex max-h-[90vh] w-full flex-col p-0 ${maxWidth}`}
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-plum-100 p-5">
          <h3>{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="rounded-[8px] p-1 text-cocoa-500 transition-colors hover:bg-plum-50"
          >
            <X aria-hidden="true" size={20} />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-5 text-sm text-cocoa-600">
          {children}
        </div>
        {footer ? (
          <div className="flex shrink-0 justify-end gap-3 border-t border-plum-100 p-5">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}
