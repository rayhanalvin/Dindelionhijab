"use client";

import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";

export interface DropdownOption {
  value: string;
  label: string;
}

export function Dropdown({
  label,
  value,
  options,
  onChange,
  placeholder = "Pilih",
}: {
  label: string;
  value: string;
  options: DropdownOption[];
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="relative">
      <span className="label">{label}</span>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="field flex items-center justify-between text-left"
      >
        <span className={selected ? "" : "text-cocoa-500"}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown aria-hidden="true" size={18} />
      </button>
      {open ? (
        <ul
          role="listbox"
          aria-label={label}
          className="card absolute z-20 mt-1 max-h-64 w-full overflow-auto p-1"
        >
          {options.map((option) => (
            <li key={option.value}>
              <button
                type="button"
                role="option"
                aria-selected={option.value === value}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                className={`w-full rounded-[8px] px-3 py-2 text-left text-sm transition-colors hover:bg-plum-50 ${
                  option.value === value ? "bg-plum-50 text-plum-700" : ""
                }`}
              >
                {option.label}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
