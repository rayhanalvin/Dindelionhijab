"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthCard, Field, FormError, SubmitRow, useFormSubmit } from "@/components/auth/auth-form";
import { showToast } from "@/components/ui/toast";

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<AuthCard title="Reset Password"><p className="text-sm text-cocoa-600">Memuat...</p></AuthCard>}>
      <ResetForm />
    </Suspense>
  );
}

function ResetForm() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");

  const { loading, handle } = useFormSubmit(async () => {
    setError("");
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      setError("Password minimal 8 karakter dan berisi huruf dan angka.");
      return;
    }
    if (password !== confirm) {
      setError("Konfirmasi password tidak sama.");
      return;
    }
    const response = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password, confirm }),
    });
    const data = (await response.json()) as { ok: boolean; message?: string };
    if (!data.ok) {
      setError(data.message ?? "Tautan reset tidak berlaku.");
      return;
    }
    showToast("Password baru disimpan. Silakan masuk.");
    router.push("/login");
  });

  if (!token) {
    return (
      <AuthCard title="Tautan tidak berlaku">
        <p className="text-sm text-cocoa-600">
          Tautan reset ini sudah dipakai atau kedaluwarsa. Minta tautan baru dari
          halaman Lupa Password.
        </p>
        <Link href="/lupa-password" className="btn btn-primary mt-5">
          Minta tautan baru
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Reset Password"
      subtitle="Buat password baru untuk akunmu."
      footer={
        <p className="text-center text-sm">
          <Link href="/login" className="link-underline font-medium">
            Kembali ke Masuk
          </Link>
        </p>
      }
    >
      <form onSubmit={handle} noValidate className="space-y-4">
        {error ? <FormError message={error} /> : null}
        <Field id="password" label="Password baru" type="password" value={password} onChange={setPassword} required hint="Minimal 8 karakter, huruf dan angka." autoComplete="new-password" />
        <Field id="confirm" label="Konfirmasi password baru" type="password" value={confirm} onChange={setConfirm} required autoComplete="new-password" />
        <SubmitRow loading={loading} label="Simpan password baru" />
      </form>
    </AuthCard>
  );
}
