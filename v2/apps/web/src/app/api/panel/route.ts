import { NextResponse } from "next/server";
import { appRouter } from "@ztris/trpc";

export async function GET() {
  if (process.env.NODE_ENV === "production") {
    return new NextResponse("Not Found", { status: 404 });
  }

  // @ts-expect-error - trpc-ui is an optional dev dependency
  const { renderTrpcPanel } = await import("trpc-ui");

  return new NextResponse(
    renderTrpcPanel(appRouter, {
      url: "/api/trpc",
    }),
    {
      status: 200,
      headers: { "Content-Type": "text/html" },
    }
  );
}
