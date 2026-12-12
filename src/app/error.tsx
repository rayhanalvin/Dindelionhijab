"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="text-xs font-medium tracking-[0.2em] text-mauve uppercase">
        Terjadi kesalahan
      </p>
      <h1>Ada yang tidak berjalan seperti seharusnya</h1>
      <p className="measure text-sm text-cocoa-600">
        Coba muat ulang halaman. Bila masih terjadi, hubungi Customer Care kami.
      </p>
      <button type="button" onClick={reset} className="btn btn-primary">
        Coba lagi
      </button>
      <a href="/customer-care" className="link-underline text-sm">
        Hubungi Customer Care
      </a>
    </div>
  );
}
