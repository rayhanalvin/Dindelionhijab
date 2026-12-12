import { NextResponse } from "next/server";
import { ZodError } from "zod";

/** Ubah error tak terduga menjadi respons JSON yang jelas (Bab 10, larangan menelan error). */
export function errorResponse(error: unknown): NextResponse {
  if (error instanceof ZodError) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of error.issues) {
      const key = issue.path.join(".") || "form";
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return NextResponse.json(
      { ok: false, message: "Periksa kembali isian kamu.", fieldErrors },
      { status: 400 },
    );
  }

  const message = error instanceof Error ? error.message : "Terjadi kesalahan.";
  if (message === "UNAUTHORIZED") {
    return NextResponse.json(
      { ok: false, message: "Masuk dulu untuk melanjutkan." },
      { status: 401 },
    );
  }
  if (message === "FORBIDDEN") {
    return NextResponse.json(
      { ok: false, message: "Kamu tidak punya akses ke tindakan ini." },
      { status: 403 },
    );
  }

  console.error("[api]", error);
  return NextResponse.json(
    { ok: false, message: "Terjadi kesalahan di server. Coba lagi." },
    { status: 500 },
  );
}

export function ok<T>(data: T): NextResponse {
  return NextResponse.json({ ok: true, ...(data as object) });
}
