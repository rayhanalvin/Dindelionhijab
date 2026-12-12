"use client";

import Link from "next/link";
import { useSession } from "@/lib/session";
import { EmptyState } from "@/components/ui/empty-state";

/**
 * Penjaga tampilan area pelanggan. Pemeriksaan sesungguhnya tetap di server
 * pada Tahap 2. Pada Tahap 1, ini mencegah akses tampilan tanpa sesi.
 */
export function CustomerGuard({ children }: { children: React.ReactNode }) {
  const { user } = useSession();
  if (!user) {
    return (
      <div className="wrap py-16">
        <EmptyState
          title="Masuk dulu untuk melanjutkan"
          body="Halaman ini hanya untuk pelanggan yang sudah masuk."
          action={
            <Link href="/login" className="btn btn-primary mt-2">
              Masuk
            </Link>
          }
        />
      </div>
    );
  }
  return <>{children}</>;
}

export function CustomerPage({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="wrap py-10">
      <h1 className="text-3xl md:text-[2.75rem]">{title}</h1>
      {subtitle ? (
        <p className="measure mt-2 mb-8 text-sm text-cocoa-600">{subtitle}</p>
      ) : (
        <div className="mb-8" />
      )}
      <CustomerGuard>{children}</CustomerGuard>
    </div>
  );
}
