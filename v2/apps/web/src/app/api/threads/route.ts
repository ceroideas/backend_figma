import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@ztris/db";

export async function GET() {
  const user = await getSession();
  if (!user) return NextResponse.json([], { status: 401 });

  const threads = await prisma.chatThread.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      title: true,
      projectId: true,
      createdAt: true,
      updatedAt: true,
      _count: { select: { messages: true } },
    },
    take: 50,
  });

  return NextResponse.json({
    threads: threads.map((t) => ({
      id: t.id,
      title: t.title,
      projectId: t.projectId,
      createdAt: t.createdAt.getTime(),
      updatedAt: t.updatedAt.getTime(),
      messageCount: t._count.messages,
    })),
  });
}

export async function POST(req: Request) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const thread = await prisma.chatThread.create({
    data: {
      userId: user.id,
      title: body.title || "New conversation",
      projectId: body.projectId ?? null,
    },
  });

  return NextResponse.json({ id: thread.id, title: thread.title });
}

export async function PATCH(req: Request) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  if (!body.id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await prisma.chatThread.updateMany({
    where: { id: body.id, userId: user.id },
    data: { title: body.title },
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await prisma.chatThread.deleteMany({
    where: { id, userId: user.id },
  });

  return NextResponse.json({ ok: true });
}
