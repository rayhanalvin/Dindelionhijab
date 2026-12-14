"use client";

import { useState, type ReactNode } from "react";

export interface TabItem {
  id: string;
  label: string;
  content: ReactNode;
}

/**
 * Komponen tab sederhana untuk halaman admin (Bab 7). Menampilkan beberapa
 * bagian terkait dalam satu halaman agar pengelolaan data tidak berbelit.
 */
export function Tabs({ items, initial }: { items: TabItem[]; initial?: string }) {
  const [active, setActive] = useState(initial ?? items[0]?.id ?? "");

  return (
    <div>
      <div role="tablist" aria-label="Bagian halaman" className="mb-6 flex flex-wrap gap-2">
        {items.map((item) => {
          const isActive = item.id === active;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActive(item.id)}
              className={`rounded-[8px] border px-4 py-2 text-sm transition-colors ${
                isActive
                  ? "border-plum-600 bg-plum-200/50 font-medium text-plum-800"
                  : "border-plum-100 text-cocoa-600 hover:bg-plum-50"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {items
        .filter((item) => item.id === active)
        .map((item) => (
          <div key={item.id} role="tabpanel">
            {item.content}
          </div>
        ))}
    </div>
  );
}
