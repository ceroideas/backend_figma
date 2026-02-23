"use client";

import dynamic from "next/dynamic";

const ChatDrawer = dynamic(
  () => import("@/visx/chat/ChatDrawer").then((m) => ({ default: m.ChatDrawer })),
  { ssr: false }
);

export function ZtrisChatDrawer() {
  return <ChatDrawer />;
}
