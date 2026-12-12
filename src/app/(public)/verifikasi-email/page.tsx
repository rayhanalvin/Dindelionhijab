"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { MailCheck, CheckCircle2, AlertCircle } from "lucide-react";
import { AuthCard } from "@/components/auth/auth-form";
import { useSession } from "@/lib/session";

export default function VerifikasiEmailPage() {
  return (
    <Suspense fallback={<AuthCard title="Verifikasi Email"><p className="text-sm text-cocoa-600">Memuat...</p></AuthCard>}>
      <VerifikasiBody />
    </Suspense>
  );
}

function VerifikasiBody() {
  const params = useSearchParams();
  const email = params.get("email");
  const token = params.get("token");
  const { update } = useSession();
  const [state, setState] = useState<"idle" | "verifying" | "done" | "error">(
    token ? "verifying" : "idle",
  );
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token) return;
    let active = true;
    void fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then((res) => res.json())
      .then((data: { ok: boolean; message?: string }) => {
        if (!active) return;
        if (data.ok) {
          setState("done");
          // Segarkan sesi agar status verifikasi email ikut diperbarui.
          void update();
        } else {
          setState("error");
          setMessage(data.message ?? "Tautan tidak berlaku.");
        }
      })
      .catch(() => {
        if (active) {
          setState("error");
          setMessage("Terjadi kesalahan. Coba lagi.");
        }
      });
    return () => {
      active = false;
    };
  }, [token, update]);

  async function resend() {
    if (!email) return;
    await fetch("/api/auth/verify-email", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    setMessage("Bila email terdaftar dan belum aktif, kami sudah mengirim tautan baru.");
  }

  if (token) {
    return (
      <AuthCard title="Verifikasi Email">
        <div className="flex flex-col items-center gap-4 text-center">
          {state === "verifying" ? (
            <p className="text-sm text-cocoa-600">Memverifikasi emailmu...</p>
          ) : state === "done" ? (
            <>
              <CheckCircle2 aria-hidden="true" size={32} className="text-[#4c6544]" />
              <p className="text-sm text-cocoa-600">
                Emailmu sudah terverifikasi. Status di Pengaturan Akun juga sudah diperbarui.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <Link href="/akun/profil" className="btn btn-primary">
                  Buka Pengaturan Akun
                </Link>
                <Link href="/" className="btn btn-secondary">
                  Ke Home
                </Link>
              </div>
            </>
          ) : (
            <>
              <AlertCircle aria-hidden="true" size={32} className="text-[#a83b3b]" />
              <p className="text-sm text-cocoa-600">{message}</p>
              <button type="button" className="btn btn-secondary" onClick={resend}>
                Kirim ulang tautan
              </button>
            </>
          )}
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Verifikasi Email">
      <div className="flex flex-col items-center gap-4 text-center">
        <MailCheck aria-hidden="true" size={32} className="text-plum-600" />
        <p className="text-sm text-cocoa-600">
          Kami sudah mengirim tautan verifikasi ke {email ?? "emailmu"}. Tautan berlaku 24 jam.
        </p>
        <p className="text-sm text-cocoa-600">
          Buka emailmu dan klik tautan verifikasi. Kamu tetap bisa masuk dan berbelanja
          sebelum email diverifikasi.
        </p>
        <button type="button" className="btn btn-secondary" onClick={resend}>
          Kirim ulang tautan
        </button>
        {message ? <p className="text-xs text-plum-700">{message}</p> : null}
        <Link href="/login" className="link-underline text-sm">
          Ke halaman Masuk
        </Link>
      </div>
    </AuthCard>
  );
}
