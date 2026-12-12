"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useSession } from "@/lib/session";
import type { BagItemView } from "@/lib/types";

interface BagContextValue {
  bag: BagItemView[];
  count: number;
  loading: boolean;
  addItem: (variantId: string, qty: number) => Promise<void>;
  updateItem: (variantId: string, patch: { qty?: number; selected?: boolean }) => Promise<void>;
  removeItem: (variantId: string) => Promise<void>;
  reload: () => Promise<void>;
}

const BagContext = createContext<BagContextValue | null>(null);

/** Tas belanja disimpan di database per pengguna (Bab 6 bagian N). */
export function BagProvider({ children }: { children: React.ReactNode }) {
  const { user, status } = useSession();
  const [bag, setBag] = useState<BagItemView[]>([]);
  const [loading, setLoading] = useState(false);

  const reload = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await fetch("/api/bag");
      const data = (await res.json()) as { ok: boolean; items?: BagItemView[] };
      setBag(data.items ?? []);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (status !== "authenticated") return;
    let active = true;
    fetch("/api/bag")
      .then((res) => res.json())
      .then((data: { ok: boolean; items?: BagItemView[] }) => {
        if (active) setBag(data.items ?? []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [status]);

  const addItem = useCallback(
    async (variantId: string, qty: number) => {
      const res = await fetch("/api/bag", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ variantId, qty }),
      });
      const data = (await res.json()) as { ok: boolean; item?: BagItemView };
      if (data.ok && data.item) {
        setBag((prev) => {
          const others = prev.filter((i) => i.variantId !== variantId);
          return [...others, data.item as BagItemView];
        });
      }
    },
    [],
  );

  const updateItem = useCallback(
    async (variantId: string, patch: { qty?: number; selected?: boolean }) => {
      setBag((prev) =>
        prev.map((i) => (i.variantId === variantId ? { ...i, ...patch } : i)),
      );
      await fetch("/api/bag", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ variantId, ...patch }),
      });
    },
    [],
  );

  const removeItem = useCallback(async (variantId: string) => {
    setBag((prev) => prev.filter((i) => i.variantId !== variantId));
    await fetch("/api/bag", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ variantId }),
    });
  }, []);

  const value = useMemo<BagContextValue>(() => {
    const visible = user ? bag : [];
    return {
      bag: visible,
      count: visible.reduce((sum, item) => sum + item.qty, 0),
      loading,
      addItem,
      updateItem,
      removeItem,
      reload,
    };
  }, [user, bag, loading, addItem, updateItem, removeItem, reload]);

  return <BagContext.Provider value={value}>{children}</BagContext.Provider>;
}

export function useBag(): BagContextValue {
  const ctx = useContext(BagContext);
  if (!ctx) throw new Error("useBag harus dipakai di dalam BagProvider");
  return ctx;
}
