import { prisma } from "@/lib/prisma";
import { sendEmail, emailShell } from "@/lib/mail";
import { formatRupiah } from "@/lib/format";

/** Notifikasi in-app untuk admin tertentu (Bab 6 bagian T, Task 3.5). */
export async function notifyAdmins(input: {
  type: "ORDER" | "WEBHOOK_FAIL" | "STOCK_MIN" | "COMPLAINT" | "CART" | "REVIEW" | "RETURN" | "CUSTOMER" | "PAYMENT" | "SHIPPING" | "CHAT";
  title: string;
  body: string;
}) {
  const admins = await prisma.user.findMany({ where: { role: "ADMIN" }, select: { id: true, email: true } });
  if (admins.length === 0) return;
  await prisma.notification.createMany({
    data: admins.map((a) => ({
      userId: a.id,
      type: input.type,
      title: input.title,
      body: input.body,
    })),
  });

  // Email ke admin untuk pesanan baru dan webhook gagal (Bab 6 bagian AD).
  const setting = await prisma.siteSetting.findUnique({ where: { key: "notifEmail" } });
  const target = (setting?.value as { email?: string } | null)?.email ?? admins[0].email;
  if (target) {
    await sendEmail({
      to: target,
      subject: input.title,
      html: emailShell(input.title, `<p>${input.body}</p>`),
    });
  }
}

/** Kirim email konfirmasi pesanan ke pelanggan (Task 3.4). */
export async function sendOrderConfirmation(orderNumber: string) {
  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true, user: true },
  });
  if (!order?.user?.email) return;
  const rows = order.items
    .map((i) => `<li>${i.productName} (${i.colorName}) x ${i.qty} - ${formatRupiah(i.lineTotal)}</li>`)
    .join("");
  await sendEmail({
    to: order.user.email,
    subject: `Pesanan ${order.orderNumber} sudah dibuat`,
    html: emailShell(
      `Pesanan ${order.orderNumber}`,
      `<p>Terima kasih, pesananmu sudah kami terima. Selesaikan pembayaran sebelum 24 jam.</p>
       <ul>${rows}</ul>
       <p><strong>Total: ${formatRupiah(order.total)}</strong></p>`,
      "Buka Halaman Pembayaran",
      `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/payment/${order.orderNumber}`,
    ),
  });
}

/** Email waitlist restock, satu kali per email (Bab 6 bagian AA). */
export async function notifyWaitlist(productId: string) {
  const entries = await prisma.waitlistEntry.findMany({
    where: { variant: { productId }, notifiedAt: null },
    include: { variant: { include: { product: { select: { name: true } } } } },
  });
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "";
  for (const entry of entries) {
    await sendEmail({
      to: entry.email,
      subject: `${entry.variant.product.name} sudah tersedia lagi`,
      html: emailShell(
        "Restock",
        `<p>Warna ${entry.variant.colorName} untuk ${entry.variant.product.name} sudah tersedia lagi.</p>`,
        "Lihat Produk",
        `${base}/explore/produk`,
      ),
    });
    await prisma.waitlistEntry.update({
      where: { id: entry.id },
      data: { notifiedAt: new Date() },
    });
  }
}
