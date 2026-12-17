import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/current-user";
import { listMessages } from "@/lib/chat";

export const dynamic = "force-dynamic";

/**
 * Admin: daftar semua percakapan pelanggan, diurutkan dari yang paling baru
 * berpesan. Berisi ringkasan pesan terakhir dan jumlah belum terbaca.
 */
export async function GET(request: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const conversationId = searchParams.get("id");

    // Detail satu percakapan.
    if (conversationId) {
      const conversation = await prisma.conversation.findUnique({
        where: { id: conversationId },
        include: { customer: { select: { id: true, name: true, username: true, email: true } } },
      });
      if (!conversation) {
        return NextResponse.json({ ok: false, message: "Percakapan tidak ditemukan." }, { status: 404 });
      }
      const messages = await listMessages(conversation.id, "ADMIN");
      await prisma.conversation.update({
        where: { id: conversation.id },
        data: { adminReadAt: new Date() },
      });
      return NextResponse.json({
        ok: true,
        conversation: {
          id: conversation.id,
          customer: {
            id: conversation.customer.id,
            name: conversation.customer.name,
            username: conversation.customer.username,
            email: conversation.customer.email,
          },
          messages,
        },
      });
    }

    // Daftar semua percakapan.
    const conversations = await prisma.conversation.findMany({
      include: {
        customer: { select: { id: true, name: true, username: true, email: true } },
        messages: { orderBy: { createdAt: "desc" }, take: 1 },
      },
      orderBy: { lastMessageAt: "desc" },
    });

    const items = await Promise.all(
      conversations.map(async (c) => {
        const unread = await prisma.chatMessage.count({
          where: {
            conversationId: c.id,
            senderRole: "PELANGGAN",
            ...(c.adminReadAt ? { createdAt: { gt: c.adminReadAt } } : {}),
          },
        });
        const last = c.messages[0];
        return {
          id: c.id,
          customer: {
            id: c.customer.id,
            name: c.customer.name,
            username: c.customer.username,
            email: c.customer.email,
          },
          lastMessage: last?.body ?? "",
          lastSenderRole: last?.senderRole ?? null,
          lastMessageAt: c.lastMessageAt.toISOString(),
          unread,
        };
      }),
    );

    return NextResponse.json({ ok: true, items });
  } catch (error) {
    return errorResponse(error);
  }
}

/** Admin: kirim balasan ke seorang pelanggan. */
export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const { conversationId, body, mediaType, mediaUrl } = (await request.json()) as { conversationId?: string; body?: string; mediaType?: string; mediaUrl?: string };
    const text = (body ?? "").trim();
    if (!conversationId) {
      return NextResponse.json({ ok: false, message: "conversationId wajib ada." }, { status: 400 });
    }
    if (text.length === 0 && !mediaUrl) {
      return NextResponse.json({ ok: false, message: "Tulis pesan dulu." }, { status: 400 });
    }
    if (text.length > 1000) {
      return NextResponse.json({ ok: false, message: "Pesan maksimal 1000 karakter." }, { status: 400 });
    }

    const conversation = await prisma.conversation.findUnique({ where: { id: conversationId } });
    if (!conversation) {
      return NextResponse.json({ ok: false, message: "Percakapan tidak ditemukan." }, { status: 404 });
    }

    const message = await prisma.chatMessage.create({
      data: {
        conversationId,
        senderId: admin.id,
        senderRole: "ADMIN",
        body: text,
        mediaType: mediaUrl ? (mediaType?.toUpperCase().startsWith("VIDEO") ? "VIDEO" : mediaType?.toUpperCase().startsWith("AUDIO") ? "AUDIO" : "IMAGE") : "TEXT",
        mediaUrl: mediaUrl ?? "",
      },
    });
    await prisma.conversation.update({
      where: { id: conversationId },
      data: { lastMessageAt: new Date(), adminReadAt: new Date() },
    });

    // Beri tahu pelanggan ada balasan dari admin.
    await prisma.notification.create({
      data: {
        userId: conversation.customerId,
        type: "CHAT",
        title: "Balasan dari Admin",
        body: text.length > 80 ? `${text.slice(0, 80)}...` : text,
      },
    });

    return ok({ id: message.id });
  } catch (error) {
    return errorResponse(error);
  }
}

/** Admin: hapus satu percakapan beserta pesannya. */
export async function DELETE(request: Request) {
  try {
    await requireAdmin();
    const { conversationId } = (await request.json()) as { conversationId?: string };
    if (!conversationId) {
      return NextResponse.json({ ok: false, message: "conversationId wajib ada." }, { status: 400 });
    }
    await prisma.conversation.delete({ where: { id: conversationId } });
    return ok({});
  } catch (error) {
    return errorResponse(error);
  }
}
