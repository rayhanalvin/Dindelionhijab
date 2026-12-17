import { prisma } from "@/lib/prisma";

export interface ChatMessageView {
  id: string;
  senderRole: "PELANGGAN" | "ADMIN";
  body: string;
  mediaType: string;
  mediaUrl: string;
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
  const conversation = await prisma.conversation.create({ data: { customerId } });
  await prisma.chatMessage.create({
    data: {
      conversationId: conversation.id,
      senderId: "CHATBOT",
      senderRole: "ADMIN",
      body: "Halo! Saya asisten Dindelion. Ceritakan kebutuhan atau kendala pesananmu, lalu kami teruskan ke admin bila diperlukan.",
      mediaType: "TEXT",
      mediaUrl: "",
    },
  });
  await prisma.conversation.update({
    where: { id: conversation.id },
    data: { lastMessageAt: new Date() },
  });
  return conversation;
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
    mediaType: m.mediaType,
    mediaUrl: m.mediaUrl,
    createdAt: m.createdAt.toISOString(),
    mine: m.senderRole === viewerRole,
  }));
}
