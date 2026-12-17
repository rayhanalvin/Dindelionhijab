import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse, ok } from "@/lib/api";
import { requireUser } from "@/lib/current-user";
import { getOrCreateConversation, listMessages } from "@/lib/chat";

export const dynamic = "force-dynamic";

/** Daftar pesan chat pelanggan yang sedang masuk (thread miliknya sendiri). */
export async function GET() {
  try {
    const me = await requireUser();
    const conversation = await getOrCreateConversation(me.id);
    const messages = await listMessages(conversation.id, "PELANGGAN");

    // Tandai sisi pelanggan sudah membaca saat pesan dibuka.
    await prisma.conversation.update({
      where: { id: conversation.id },
      data: { customerReadAt: new Date() },
    });

    return NextResponse.json({
      ok: true,
      conversationId: conversation.id,
      messages,
      adminLastReadAt: conversation.adminReadAt ? conversation.adminReadAt.toISOString() : null,
    });
  } catch (error) {
    return errorResponse(error);
  }
}

/** Kirim pesan dari pelanggan ke admin. Wajib masuk agar bisa berkomunikasi. */
export async function POST(request: Request) {
  try {
    const me = await requireUser();
    const { body, mediaType, mediaUrl } = (await request.json()) as { body?: string; mediaType?: string; mediaUrl?: string };
    const text = (body ?? "").trim();
    if (text.length === 0 && !mediaUrl) {
      return NextResponse.json({ ok: false, message: "Tulis pesan dulu." }, { status: 400 });
    }
    if (text.length > 1000) {
      return NextResponse.json({ ok: false, message: "Pesan maksimal 1000 karakter." }, { status: 400 });
    }

    const conversation = await getOrCreateConversation(me.id);
    const message = await prisma.chatMessage.create({
      data: {
        conversationId: conversation.id,
        senderId: me.id,
        senderRole: "PELANGGAN",
        body: text,
        mediaType: mediaUrl ? (mediaType?.toUpperCase().startsWith("VIDEO") ? "VIDEO" : mediaType?.toUpperCase().startsWith("AUDIO") ? "AUDIO" : "IMAGE") : "TEXT",
        mediaUrl: mediaUrl ?? "",
      },
    });
    await prisma.conversation.update({
      where: { id: conversation.id },
      data: { lastMessageAt: new Date(), customerReadAt: new Date() },
    });

    // Beri tahu admin ada pesan masuk dari pelanggan.
    const admins = await prisma.user.findMany({ where: { role: "ADMIN" }, select: { id: true } });
    if (admins.length > 0) {
      const who = me.username ?? me.name ?? "Pelanggan";
      await prisma.notification.createMany({
        data: admins.map((a) => ({
          userId: a.id,
          type: "CHAT",
          title: `Pesan baru dari ${who}`,
          body: text.length > 80 ? `${text.slice(0, 80)}...` : text,
        })),
      });
      await prisma.conversation.update({
        where: { id: conversation.id },
        data: { adminReadAt: null },
      });
    }

    return ok({ id: message.id });
  } catch (error) {
    return errorResponse(error);
  }
}
