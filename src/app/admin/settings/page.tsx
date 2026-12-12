import { PageHeader, Card } from "@/components/admin/admin-ui";
import { StatusBadge } from "@/components/ui/badges";
import { SettingsForm } from "@/components/admin/settings-form";
import { adminAuditLogs } from "@/lib/admin-queries";
import { loadPaymentSetting, loadShippingSetting, loadStoreSetting } from "@/lib/data";
import { formatDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const [store, payment, shipping, logs] = await Promise.all([
    loadStoreSetting(),
    loadPaymentSetting(),
    loadShippingSetting(),
    adminAuditLogs(),
  ]);

  return (
    <div>
      <PageHeader
        title="Settings"
        subtitle="Profil toko, payment, shipping, akun, keamanan, notifikasi, dan media sosial."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <SettingsForm
          store={
            store ?? {
              name: "",
              address: "",
              whatsapp: "",
              email: "",
              instagram: "",
              tiktok: "",
            }
          }
          payment={payment ?? { qris: true, va: true, transfer: true, ewallet: false }}
          shipping={shipping ?? { jne: true, sic: true, jnt: false }}
        />

        <Card title="Audit Log Terbaru">
          {logs.length === 0 ? (
            <p className="text-sm text-cocoa-500">Belum ada catatan audit.</p>
          ) : (
            <ul className="space-y-2 text-sm text-cocoa-600">
              {logs.map((log) => (
                <li key={log.id} className="rounded-[8px] border border-plum-100 p-2">
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs">{log.action}</span>
                    <StatusBadge label={log.entity} tone="neutral" />
                  </span>
                  <span className="mt-1 block text-xs text-cocoa-500">
                    {log.entityId} - {formatDateTime(log.createdAt.toISOString())}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
