"use client";

import { useState } from "react";
import Link from "next/link";
import { AuthCard, Field, SubmitRow, useFormSubmit } from "@/components/auth/auth-form";

export default function LupaPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [notDelivered, setNotDelivered] = useState(false);

  const { loading, handle } = useFormSubmit(async () => {
    const res = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = (await res.json()) as { ok: boolean; delivered?: boolean };
    // Pesan sama untuk email terdaftar dan tidak terdaftar (Bab 6 bagian F).
    setNotDelivered(data.delivered === false);
    setSent(true);
  });

  return (
    <AuthCard
      title="Lupa Password"
      subtitle="Masukkan emailmu. Kami kirim tautan reset yang berlaku 60 menit."
      footer={
        <p className="text-center text-sm">
          <Link href="/login" className="link-underline font-medium">
            Kembali ke Masuk
          </Link>
        </p>
      }
    >
      {sent ? (
        <p className="rounded-[8px] border border-plum-200 bg-plum-50 px-3 py-2 text-sm text-cocoa-600">
          {notDelivered
            ? "Email service belum dikonfigurasi di server, sehingga tautan reset belum dapat dikirim. Hubungi admin untuk mengaktifkan layanan email."
            : "Bila email terdaftar, kami sudah mengirim tautan reset ke alamat itu. Periksa kotak masuk dan folder spam."}
        </p>
      ) : (
        <form onSubmit={handle} noValidate className="space-y-4">
          <Field id="email" label="Email" type="email" value={email} onChange={setEmail} required autoComplete="email" />
          <SubmitRow loading={loading} label="Kirim tautan reset" />
        </form>
      )}
    </AuthCard>
  );
}
