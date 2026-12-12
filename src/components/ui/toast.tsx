"use client";

import { useEffect, useState } from "react";

type ToastType = "success" | "error" | "info";

interface ToastState {
  message: string;
  type: ToastType;
}

/**
 * Toast sederhana berbasis event window. Dipakai pada interaksi tampilan
 * yang belum tersambung ke server pada Tahap 1.
 */
export function showToast(message: string, type: ToastType = "success") {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<ToastState>("dh-toast", { detail: { message, type } }),
  );
}

const toneClass: Record<ToastType, string> = {
  success: "border-l-4 border-l-[#5f7d55]",
  error: "border-l-4 border-l-[#a83b3b]",
  info: "border-l-4 border-l-[#813a50]",
};

export function ToastRegion() {
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<ToastState>).detail;
      setToast(detail);
    };
    window.addEventListener("dh-toast", handler);
    return () => window.removeEventListener("dh-toast", handler);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-sm sm:left-auto sm:right-6"
    >
      <div
        className={`rounded-[12px] bg-white px-4 py-3 text-sm shadow-[var(--shadow-soft)] ${toneClass[toast.type]}`}
      >
        {toast.message}
      </div>
    </div>
  );
}
