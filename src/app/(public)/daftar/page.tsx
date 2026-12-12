"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthCard, Field, FormError, GoogleButton, SubmitRow, useFormSubmit } from "@/components/auth/auth-form";
import { showToast } from "@/components/ui/toast";
import { signIn } from "@/lib/session";

const usernamePattern = /^[a-z0-9_]{3,20}$/;

export default function DaftarPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [globalError, setGlobalError] = useState("");

  const { loading, handle } = useFormSubmit(async () => {
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = "Nama lengkap wajib diisi.";
    if (!usernamePattern.test(username))
      next.username = "Username 3 sampai 20 karakter, huruf kecil, angka, dan garis bawah saja.";
    if (!/^\S+@\S+\.\S+$/.test(email)) next.email = "Masukkan email yang benar.";
    if (!whatsapp.trim()) next.whatsapp = "Nomor WhatsApp wajib diisi.";
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password))
      next.password = "Password minimal 8 karakter dan berisi huruf dan angka.";
    if (password !== confirm) next.confirm = "Konfirmasi password tidak sama.";
    setErrors(next);
    setGlobalError("");
    if (Object.keys(next).length > 0) return;

    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, username, email, whatsapp, password, confirm }),
    });
    const data = (await response.json()) as {
      ok: boolean;
      message?: string;
      fieldErrors?: Record<string, string>;
    };
    if (!data.ok) {
      if (data.fieldErrors) setErrors(data.fieldErrors);
      setGlobalError(data.message ?? "Pendaftaran gagal. Coba lagi.");
      return;
    }
    // Akun langsung aktif: masuk memakai username dan password yang baru dibuat,
    // tanpa dialihkan ke verifikasi email (revisi).
    const result = await signIn("credentials", { identifier: username, password, redirect: false });
    if (!result || result.error) {
      showToast("Akun dibuat. Silakan masuk.");
      router.push("/login");
      return;
    }
    showToast("Akun dibuat. Kamu sudah masuk.");
    router.push("/");
    router.refresh();
  });
  return (
    <AuthCard
      title="Daftar"
      subtitle="Buat akun untuk belanja, melacak pesanan, dan mengulas produk."
      footer={
        <p className="text-center text-sm">
          Sudah punya akun?{" "}
          <Link href="/login" className="link-underline font-medium">
            Masuk
          </Link>
        </p>
      }
    >
      <form onSubmit={handle} noValidate className="space-y-4">
        {globalError ? <FormError message={globalError} /> : null}
        <Field id="name" label="Nama lengkap" value={name} onChange={setName} required error={errors.name} autoComplete="name" />
        <Field
          id="username"
          label="Username"
          value={username}
          onChange={(v) => setUsername(v.toLowerCase())}
          required
          error={errors.username}
          hint="3 sampai 20 karakter, huruf kecil, angka, garis bawah."
          autoComplete="username"
        />
        <Field id="email" label="Email" type="email" value={email} onChange={setEmail} required error={errors.email} autoComplete="email" />
        <Field id="whatsapp" label="WhatsApp" value={whatsapp} onChange={setWhatsapp} required error={errors.whatsapp} autoComplete="tel" placeholder="0800XXXXXXXX" />
        <Field id="password" label="Password" type="password" value={password} onChange={setPassword} required error={errors.password} hint="Minimal 8 karakter, huruf dan angka." autoComplete="new-password" />
        <Field id="confirm" label="Konfirmasi password" type="password" value={confirm} onChange={setConfirm} required error={errors.confirm} autoComplete="new-password" />
        <SubmitRow loading={loading} label="Daftar" />
        <div className="flex items-center gap-3 text-xs text-cocoa-500">
          <span className="h-px flex-1 bg-plum-100" />
          atau
          <span className="h-px flex-1 bg-plum-100" />
        </div>
        <GoogleButton label="Daftar" />
      </form>
    </AuthCard>
  );
}
