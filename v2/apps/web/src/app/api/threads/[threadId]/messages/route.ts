import { NextResponse } from "next/server";

// Stub — messages are not persisted server-side yet.
export async function GET() {
  return NextResponse.json({ messages: [] });
}
