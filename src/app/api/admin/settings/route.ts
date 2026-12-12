import { prisma } from "@/lib/prisma";
import { errorResponse, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/current-user";
import { setSetting } from "@/lib/queries";

/** Simpan pengaturan toko, payment, dan shipping. Hanya admin (Bab 6 bagian AD). */
export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const body = (await request.json()) as {
      store?: Record<string, string>;
      payment?: Record<string, boolean>;
      shipping?: Record<string, boolean>;
      pickup?: Record<string, boolean | string>;
      notifEmail?: string;
    };

    if (body.store) await setSetting("store", body.store);
    if (body.payment) await setSetting("payment", body.payment);
    if (body.shipping) await setSetting("shipping", body.shipping);
    if (body.pickup) await setSetting("pickup", body.pickup);
    if (body.notifEmail) await setSetting("notifEmail", { email: body.notifEmail });
    await prisma.auditLog.create({
      data: {
        actorId: admin.id,
        action: "SETTINGS_UPDATE",
        entity: "SiteSetting",
        entityId: "store",
      },
    });

    return ok({});
  } catch (error) {
    return errorResponse(error);
  }
}
