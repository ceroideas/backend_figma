"use client";

import { use, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function SimulationDetailPage({
  params,
}: {
  params: Promise<{ id: string; simId: string }>;
}) {
  const { id, simId } = use(params);
  const router = useRouter();

  useEffect(() => {
    router.replace(`/project/${id}/simulate?sim=${simId}`);
  }, [id, simId, router]);

  return (
    <div className="flex items-center justify-center min-h-[100dvh]">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 rounded-2xl bg-neutral-100 animate-pulse" />
        <span className="text-sm text-neutral-400">Redirecting…</span>
      </div>
    </div>
  );
}
