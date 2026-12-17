"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthCard, Field, FormError, GoogleButton, SubmitRow, useFormSubmit } from "@/components/auth/auth-form";
import { signIn } from "@/lib/session";

export default function LoginPage() {
  return (
    <Suspense fallback={<AuthCard title="Masuk"><p className="text-sm text-cocoa-600">Memuat...</p></AuthCard>}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const from = params.get("dari");
  const oauthError = params.get("error");
  const [identifier, setIdentifier] = useState(params.get("identifier") ?? "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(
    oauthError
      ? oauthError === "AccessDenied" || oauthError === "OAuthCallbackError"
        ? "Masuk dengan Google diblokir. Pastikan aplikasi OAuth sudah Published, akunmu termasuk Test Users, dan Redirect URI sesuai domain produksi. Lihat panduan di Customer Care."
        : "Masuk dengan Google gagal. Coba lagi atau gunakan username dan password."
      : "",
  );

  const { loading, handle } = useFormSubmit(async () => {
    setError("");
    if (!identifier.trim()) {
      setError("Masukkan username atau email.");
      return;
    }
    if (!password) {
      setError("Masukkan password.");
      return;
    }
    // Pemeriksaan password, kunci 15 menit, dan verifikasi email di server (Bab 6 bagian E).
    const result = await signIn("credentials", {
      identifier,
      password,
      redirect: false,
    });
    if (!result || result.error) {
      const code = result?.code ?? result?.error ?? "";
      if (String(code).includes("ACCOUNT_LOCKED")) {
        setError("Akun dikunci sementara karena 5 kali salah password. Coba lagi 15 menit.");
      } else {
        setError("Username atau password salah.");
      }
      return;
    }

    // Admin diarahkan ke dashboard admin, pelanggan selalu ke Home (revisi).
    const sessionRes = await fetch("/api/auth/session");
    const session = (await sessionRes.json()) as { user?: { role?: string } };
    const isAdmin = session.user?.role === "ADMIN";
    router.push(isAdmin ? (from ?? "/admin") : "/");
    router.refresh();
  });

  return (
    <AuthCard
      title="Masuk"
      subtitle="Masuk dengan username atau email, atau lewat Google."
      footer={
        <>
          <p className="text-center text-sm">
            Belum punya akun?{" "}
            <Link href="/daftar" className="link-underline font-medium">
              Daftar
            </Link>
          </p>
          <p className="mt-2 text-center text-sm">
            <Link href="/lupa-password" className="link-underline">
              Lupa password?
            </Link>
          </p>
        </>
      }
    >
      <form onSubmit={handle} noValidate className="space-y-4">
        {from ? (
          <p className="rounded-[8px] border border-plum-200 bg-plum-50 px-3 py-2 text-sm text-cocoa-600">
            Masuk dulu untuk melanjutkan.
          </p>
        ) : null}
        {error ? <FormError message={error} /> : null}
        <Field id="identifier" label="Username atau email" value={identifier} onChange={setIdentifier} required autoComplete="username" />
        <Field id="password" label="Password" type="password" value={password} onChange={setPassword} required autoComplete="current-password" />
        <SubmitRow loading={loading} label="Masuk" />
        <div className="flex items-center gap-3 text-xs text-cocoa-500">
          <span className="h-px flex-1 bg-plum-100" />
          atau
          <span className="h-px flex-1 bg-plum-100" />
        </div>
        <GoogleButton label="Masuk" />
      </form>
    </AuthCard>
  );
}
