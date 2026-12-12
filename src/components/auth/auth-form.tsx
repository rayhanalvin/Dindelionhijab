"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { FormEvent, ReactNode } from "react";
import { signIn } from "@/lib/session";
import { showToast } from "@/components/ui/toast";

export function Field({
  id,
  label,
  type = "text",
  value,
  onChange,
  error,
  hint,
  autoComplete,
  required,
  disabled,
  placeholder,
}: {
  id: string;
  label: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  autoComplete?: string;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
        {required ? <span className="text-[#a83b3b]"> *</span> : null}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        autoComplete={autoComplete}
        required={required}
        disabled={disabled}
        placeholder={placeholder}
        className="field"
      />
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1 text-xs text-[#a83b3b]">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1 text-xs text-cocoa-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function AuthCard({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <div className="card w-full max-w-md p-8">
        <Link href="/" className="mb-5 flex flex-col items-center gap-3 text-center" aria-label="dindelionhijab">
          <Image
            src="/logo.png"
            alt="Logo dindelionhijab"
            width={84}
            height={84}
            className="h-20 w-20 rounded-full object-cover shadow-[0_6px_20px_rgba(129,58,80,0.18)]"
            priority
          />
          <span className="font-heading text-xl tracking-wide text-cocoa-800">dindelionhijab</span>
        </Link>
        <h1 className="text-center text-3xl">{title}</h1>
        {subtitle ? (
          <p className="measure mx-auto mt-2 text-center text-sm text-cocoa-600">{subtitle}</p>
        ) : null}
        <div className="mt-6">{children}</div>
        {footer ? <div className="mt-6 text-sm text-cocoa-600">{footer}</div> : null}
      </div>
    </div>
  );
}

export function GoogleButton({ label, callbackUrl = "/" }: { label: string; callbackUrl?: string }) {
  const [loading, setLoading] = useState(false);
  return (
    <button
      type="button"
      disabled={loading}
      className="btn btn-secondary w-full disabled:opacity-60"
      onClick={async () => {
        setLoading(true);
        try {
          // Pelanggan selalu diarahkan ke Home setelah masuk (Bab 6 bagian E).
          await signIn("google", { callbackUrl });
        } catch {
          showToast("Gagal membuka Google. Coba lagi.", "error");
          setLoading(false);
        }
      }}
    >
      {loading ? "Menghubungkan..." : `${label} dengan Google`}
    </button>
  );
}

export function FormError({ message }: { message: string }) {
  return (
    <p role="alert" className="rounded-[8px] border border-[#a83b3b]/30 bg-[#a83b3b]/5 px-3 py-2 text-sm text-[#8a3131]">
      {message}
    </p>
  );
}

export function SubmitRow({
  loading,
  label,
}: {
  loading: boolean;
  label: string;
}) {
  return (
    <button type="submit" disabled={loading} className="btn btn-primary w-full">
      {loading ? "Memproses..." : label}
    </button>
  );
}

export function useFormSubmit(onSubmit: () => Promise<void>) {
  const [loading, setLoading] = useState(false);
  return {
    loading,
    async handle(event: FormEvent<HTMLFormElement>) {
      event.preventDefault();
      setLoading(true);
      try {
        await onSubmit();
      } finally {
        setLoading(false);
      }
    },
  };
}
