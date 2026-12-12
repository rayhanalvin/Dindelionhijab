import { PageHeader, Card } from "@/components/admin/admin-ui";
import { StatusBadge } from "@/components/ui/badges";
import { SettingsForm } from "@/components/admin/settings-form";
import { PaymentMethodsManager } from "@/components/admin/payment-methods-manager";
import { DataReset } from "@/components/admin/data-reset";
import { AvatarUploader } from "@/components/account/avatar-uploader";
import { adminAuditLogs } from "@/lib/admin-queries";
import { loadPickupSetting, loadShippingSetting, loadStoreSetting } from "@/lib/data";
import { prisma } from "@/lib/prisma";
import { formatDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const [store, shipping, pickup, logs, methods, counts] = await Promise.all([
    loadStoreSetting(),
    loadShippingSetting(),
    loadPickupSetting(),
    adminAuditLogs(),
    prisma.paymentMethod.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] }),
    Promise.all([
      prisma.product.count(),
      prisma.variant.count(),
      prisma.order.count(),
      prisma.payment.count(),
      prisma.user.count({ where: { role: "PELANGGAN" } }),
      prisma.expense.count(),
      prisma.capital.count(),
      prisma.review.count(),
      prisma.notification.count(),
    ]),
  ]);
  const [products, variants, orders, payments, customers, expenses, capitals, reviews, notifications] = counts;

  return (
    <div>
      <PageHeader
        title="Settings"
        subtitle="Profil toko, pengaturan pembayaran, shipping, akun, keamanan, notifikasi, dan media sosial."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Foto Profil Admin">
          <p className="mb-4 text-sm text-cocoa-600">
            Foto ini tampil di samping namamu pada sidebar dan topbar admin.
          </p>
          <AvatarUploader />
        </Card>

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
          shipping={shipping ?? { jne: true, sic: true, jnt: false }}
          pickup={pickup}
        />

        <PaymentMethodsManager
          methods={methods.map((m) => ({
            id: m.id,
            type: m.type,
            provider: m.provider,
            logoUrl: m.logoUrl,
            accountNumber: m.accountNumber,
            accountName: m.accountName,
            instructions: m.instructions,
            isActive: m.isActive,
            sortOrder: m.sortOrder,
          }))}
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

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <DataReset
          counts={{ products, variants, orders, payments, customers, expenses, capitals, reviews, notifications }}
        />
      </div>
    </div>
  );
}
