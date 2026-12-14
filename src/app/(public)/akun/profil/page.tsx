"use client";

import { useState } from "react";
import { BadgeCheck, MailWarning } from "lucide-react";
import { Field, FormError, SubmitRow, useFormSubmit } from "@/components/auth/auth-form";
import { StatusBadge } from "@/components/ui/badges";
import { AvatarUploader } from "@/components/account/avatar-uploader";
import { showToast } from "@/components/ui/toast";
import { useSession } from "@/lib/session";

export default function ProfilPage() {
  const { user, refresh, update } = useSession();
  const [name, setName] = useState(user?.name ?? "");
  const [whatsapp, setWhatsapp] = useState(user?.whatsapp ?? "");
  const [username, setUsername] = useState(user?.username ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [globalError, setGlobalError] = useState("");
  const [sendingVerify, setSendingVerify] = useState(false);

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const verified = Boolean(user?.emailVerifiedAt);

  const sendVerification = async () => {
    setSendingVerify(true);
    const res = await fetch("/api/account/verify-email", { method: "POST" });
    const data = (await res.json()) as { ok: boolean; message?: string; alreadyVerified?: boolean };
    setSendingVerify(false);
    if (!data.ok) {
      showToast(data.message ?? "Gagal mengirim tautan verifikasi.", "error");
      return;
    }
    if (data.alreadyVerified) {
      showToast("Emailmu sudah terverifikasi.");
      void update();
      return;
    }
    showToast("Tautan verifikasi sudah dikirim ke emailmu.");
  };

  const save = useFormSubmit(async () => {
    setErrors({});
    setGlobalError("");
    const res = await fetch("/api/account/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        whatsapp: whatsapp || undefined,
        username: username && username !== user?.username ? username : undefined,
      }),
    });
    const data = (await res.json()) as { ok: boolean; message?: string; fieldErrors?: Record<string, string> };
    if (!data.ok) {
      if (data.fieldErrors) setErrors(data.fieldErrors);
      setGlobalError(data.message ?? "Gagal menyimpan profil.");
      return;
    }
    showToast("Profil disimpan.");
    await update();
    refresh();
  });

  const change = useFormSubmit(async () => {
    setErrors({});
    setGlobalError("");
    const res = await fetch("/api/account/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ oldPassword, newPassword }),
    });
    const data = (await res.json()) as { ok: boolean; message?: string; fieldErrors?: Record<string, string> };
    if (!data.ok) {
      if (data.fieldErrors) setErrors(data.fieldErrors);
      setGlobalError(data.message ?? "Gagal mengubah password.");
      return;
    }
    showToast("Password diperbarui.");
    setOldPassword("");
    setNewPassword("");
  });

  return (
    <div className="space-y-6">
      <div className="card p-6">
        <h2 className="text-xl">Foto Profil & Data Akun</h2>
        <p className="mt-1 text-sm text-cocoa-600">
          Unggah, ganti, atau hapus foto profil sekaligus ubah informasi akunmu di
          halaman ini. Foto tampil pada navbar dan menu akun.
        </p>

        <div className="mt-5 border-b border-plum-100 pb-5">
          <AvatarUploader />
        </div>

        <form onSubmit={save.handle} className="mt-5 space-y-4">
          {globalError ? <FormError message={globalError} /> : null}
          <Field id="nama" label="Nama lengkap" value={name} onChange={setName} required error={errors.name} />
          <Field id="wa" label="WhatsApp" value={whatsapp} onChange={setWhatsapp} error={errors.whatsapp} hint="Nomor aktif untuk dihubungi." />
          <Field
            id="username"
            label="Username"
            value={username}
            onChange={(v) => setUsername(v.toLowerCase())}
            error={errors.username}
            required
            hint="3 sampai 20 karakter, huruf kecil, angka, garis bawah. Harus unik."
          />
          <Field id="email" label="Email" value={user?.email ?? ""} onChange={() => {}} disabled hint="Email akun tidak dapat diubah." />
          <SubmitRow loading={save.loading} label="Simpan profil" />
        </form>
      </div>

      <div className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2 className="text-xl">Status Email</h2>
          <StatusBadge
            label={verified ? "Terverifikasi" : "Belum terverifikasi"}
            tone={verified ? "success" : "neutral"}
          />
        </div>
        <p className="mt-1 text-sm text-cocoa-600">
          {verified
            ? "Emailmu sudah terverifikasi. Kamu bisa memakai email ini untuk masuk dan pemulihan akun."
            : "Emailmu belum terverifikasi. Verifikasi tidak menghalangi kamu masuk atau berbelanja. Kamu bisa memverifikasi kapan saja agar akun lebih aman, misalnya untuk memulihkan akun bila lupa username dan password."}
        </p>
        <p className="mt-3 text-sm text-cocoa-600">
          <span className="text-cocoa-500">Email akun: </span>
          <span className="font-medium text-cocoa-800">{user?.email ?? "-"}</span>
        </p>
        {verified ? (
          <p className="mt-4 flex items-center gap-2 text-sm text-[#4c6544]">
            <BadgeCheck aria-hidden="true" size={18} />
            Emailmu aktif dan terverifikasi.
          </p>
        ) : (
          <button
            type="button"
            onClick={sendVerification}
            disabled={sendingVerify}
            className="btn btn-primary mt-4 inline-flex items-center gap-2"
          >
            <MailWarning aria-hidden="true" size={16} />
            {sendingVerify ? "Mengirim..." : "Kirim tautan verifikasi email"}
          </button>
        )}
      </div>

      <div className="card p-6">
        <h2 className="text-xl">Ubah Password</h2>
        <form onSubmit={change.handle} className="mt-4 space-y-4">
          <Field id="old" label="Password lama" type="password" value={oldPassword} onChange={setOldPassword} required error={errors.oldPassword} />
          <Field id="new" label="Password baru" type="password" value={newPassword} onChange={setNewPassword} required error={errors.newPassword} hint="Minimal 8 karakter, huruf dan angka." />
          <SubmitRow loading={change.loading} label="Ubah Password" />
        </form>
      </div>
    </div>
  );
}
