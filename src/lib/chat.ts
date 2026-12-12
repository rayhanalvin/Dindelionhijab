import { prisma } from "@/lib/prisma";

export interface ChatMessageView {
  id: string;
  senderRole: "PELANGGAN" | "ADMIN";
  body: string;
  createdAt: string;
  mine: boolean;
}

/**
 * Ambil (atau buat) percakapan milik seorang pelanggan. Tiap pelanggan punya
 * satu thread chat dengan admin (Bab 6, komunikasi pelanggan-admin).
 */
export async function getOrCreateConversation(customerId: string) {
  const existing = await prisma.conversation.findUnique({ where: { customerId } });
  if (existing) return existing;
  return prisma.conversation.create({ data: { customerId } });
}

/** Daftar pesan sebuah percakapan, terlama dulu agar mudah dibaca. */
export async function listMessages(conversationId: string, viewerRole: string): Promise<ChatMessageView[]> {
  const rows = await prisma.chatMessage.findMany({
    where: { conversationId },
    orderBy: { createdAt: "asc" },
    take: 200,
  });
  return rows.map((m) => ({
    id: m.id,
    senderRole: m.senderRole === "ADMIN" ? "ADMIN" : "PELANGGAN",
    body: m.body,
    createdAt: m.createdAt.toISOString(),
    mine: m.senderRole === viewerRole,
  }));
}
