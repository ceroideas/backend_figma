import { NextResponse } from "next/server";

// Stub thread endpoints — threads are localStorage-only for now.

export async function GET() {
  return NextResponse.json([]);
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const id = body.id || crypto.randomUUID();
  return NextResponse.json({ id, title: body.title || "New conversation" });
}

export async function PATCH() {
  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  return NextResponse.json({ ok: true });
}
