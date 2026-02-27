"use client";

import { use, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function SimulationDetailPage({
  params,
}: {
  params: Promise<{ slug: string; simSlug: string }>;
}) {
  const { slug, simSlug } = use(params);
  const router = useRouter();

  useEffect(() => {
    router.replace(`/project/${slug}/simulate?sim=${simSlug}`);
  }, [slug, simSlug, router]);

  return (
    <div className="flex items-center justify-center min-h-[100dvh]">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 rounded-2xl bg-neutral-100 animate-pulse" />
        <span className="text-sm text-neutral-400">Redirecting…</span>
      </div>
    </div>
  );
}
