"use client";

import { CustomerPage } from "@/components/layout/customer-guard";
import { AccountNav } from "@/components/account/account-nav";

/**
 * Layout Pengaturan pelanggan. Navigasi sidebar rata kiri ditangani AccountNav,
 * sedangkan dropdown akun (Pengaturan + Logout) ada di navbar pelanggan.
 */
export default function AkunLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CustomerPage title="Pengaturan">
      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <AccountNav />
        <div className="min-w-0">{children}</div>
      </div>
    </CustomerPage>
  );
}
