import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@ztris/db";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ threadId: string }> }
) {
  const user = await getSession();
  if (!user) return NextResponse.json({ messages: [] }, { status: 401 });

  const { threadId } = await params;

  // Verify ownership
  const thread = await prisma.chatThread.findFirst({
    where: { id: threadId, userId: user.id },
  });
  if (!thread) return NextResponse.json({ messages: [] });

  const messages = await prisma.chatMessage.findMany({
    where: { threadId },
    orderBy: { seq: "asc" },
    select: { id: true, role: true, parts: true, seq: true, createdAt: true },
  });

  return NextResponse.json({
    messages: messages.map((m) => ({
      id: m.id,
      role: m.role,
      parts: m.parts,
      createdAt: m.createdAt.getTime(),
    })),
  });
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ threadId: string }> }
) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { threadId } = await params;

  // Verify ownership
  const thread = await prisma.chatThread.findFirst({
    where: { id: threadId, userId: user.id },
  });
  if (!thread) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json().catch(() => ({}));
  const messages = body.messages as Array<{ role: string; parts: unknown }> | undefined;

  if (!messages?.length) {
    return NextResponse.json({ error: "No messages" }, { status: 400 });
  }

  // Upsert: delete existing messages for this thread, then bulk insert
  await prisma.$transaction([
    prisma.chatMessage.deleteMany({ where: { threadId } }),
    prisma.chatMessage.createMany({
      data: messages.map((m, i) => ({
        threadId,
        role: m.role,
        parts: m.parts as any,
        seq: i,
      })),
    }),
  ]);

  // Auto-title from first user message if still default
  if (thread.title === "New conversation") {
    const firstUserMsg = messages.find((m) => m.role === "user");
    if (firstUserMsg) {
      const parts = firstUserMsg.parts as Array<{ type: string; text?: string }>;
      const textPart = parts?.find((p) => p.type === "text");
      if (textPart?.text) {
        const title = textPart.text.slice(0, 80) + (textPart.text.length > 80 ? "…" : "");
        await prisma.chatThread.update({
          where: { id: threadId },
          data: { title },
        });
      }
    }
  }

  // Touch updatedAt
  await prisma.chatThread.update({
    where: { id: threadId },
    data: { updatedAt: new Date() },
  });

  return NextResponse.json({ ok: true, count: messages.length });
}
