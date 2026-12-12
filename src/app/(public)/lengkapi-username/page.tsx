"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AuthCard, Field, FormError, SubmitRow, useFormSubmit } from "@/components/auth/auth-form";
import { useSession } from "@/lib/session";
import { showToast } from "@/components/ui/toast";

const usernamePattern = /^[a-z0-9_]{3,20}$/;

export default function LengkapiUsernamePage() {
  const router = useRouter();
  const { user, refresh } = useSession();
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");

  const { loading, handle } = useFormSubmit(async () => {
    setError("");
    if (!usernamePattern.test(username)) {
      setError("Username 3 sampai 20 karakter, huruf kecil, angka, dan garis bawah saja.");
      return;
    }
    const response = await fetch("/api/auth/complete-username", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username }),
    });
    const data = (await response.json()) as {
      ok: boolean;
      message?: string;
      fieldErrors?: Record<string, string>;
    };
    if (!data.ok) {
      setError(data.fieldErrors?.username ?? data.message ?? "Gagal menyimpan username.");
      return;
    }
    showToast("Username disimpan.");
    refresh();
    router.push("/");
  });

  return (
    <AuthCard
      title="Lengkapi Username"
      subtitle="Pengguna Google wajib mengisi username unik sebelum bertransaksi."
    >
      {user?.username ? (
        <p className="text-sm text-cocoa-600">
          Username akunmu sudah diisi: {user.username}. Kamu bisa lanjut belanja.
        </p>
      ) : (
        <form onSubmit={handle} noValidate className="space-y-4">
          {error ? <FormError message={error} /> : null}
          <Field
            id="username"
            label="Username"
            value={username}
            onChange={(v) => setUsername(v.toLowerCase())}
            required
            hint="3 sampai 20 karakter, huruf kecil, angka, garis bawah."
            autoComplete="username"
          />
          <SubmitRow loading={loading} label="Simpan username" />
        </form>
      )}
    </AuthCard>
  );
}
