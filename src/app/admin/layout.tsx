import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/current-user";
import { AdminShell } from "@/components/layout/admin-shell";
import type { AppNotification } from "@/components/layout/notification-bell";
import { adminNotifications } from "@/lib/admin-queries";

/**
 * Layout Admin: sidebar kiri untuk navigasi, topbar berisi judul fitur di kiri
 * serta lonceng notifikasi dan menu akun di kanan. Pemeriksaan peran dilakukan
 * di server (Bab 5, Bab 8).
 */
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    redirect("/login?dari=/admin");
  }

  // Topbar tetap tampil walau kueri pendukung gagal (mis. koneksi terputus sesaat).
  let notifications: AppNotification[] = [];
  try {
    const rows = await adminNotifications(user.id);
    notifications = rows.map((n) => ({
      id: n.id,
      type: n.type,
      title: n.title,
      body: n.body,
      readAt: n.readAt ? n.readAt.toISOString() : null,
      createdAt: n.createdAt.toISOString(),
    }));
  } catch (error) {
    console.error("[admin-layout] gagal memuat notifikasi", error);
  }

  return (
    <AdminShell notifications={notifications}>{children}</AdminShell>
  );
}
