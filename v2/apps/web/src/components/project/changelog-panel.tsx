"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc-client";
import { ChevronDown, ChevronRight, History, User, Clock, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

interface ChangelogPanelProps {
  projectId: string;
}

function formatAction(action: string, entityType: string, field?: string | null): string {
  if (action === "comment") return "Added comment";
  if (action === "create") return `Created ${entityType}`;
  if (action === "delete") return `Deleted ${entityType}`;
  if (field) return `Updated ${field}`;
  return `Updated ${entityType}`;
}

function DiffDisplay({ oldValue, newValue }: { oldValue: unknown; newValue: unknown }) {
  const old = typeof oldValue === "object" ? JSON.stringify(oldValue) : String(oldValue ?? "—");
  const curr = typeof newValue === "object" ? JSON.stringify(newValue) : String(newValue ?? "—");

  // Truncate long values
  const maxLen = 50;
  const oldStr = old.length > maxLen ? old.slice(0, maxLen) + "…" : old;
  const newStr = curr.length > maxLen ? curr.slice(0, maxLen) + "…" : curr;

  return (
    <div className="flex items-center gap-1.5 text-[11px]">
      <span className="line-through text-red-400">{oldStr}</span>
      <span className="text-neutral-300">→</span>
      <span className="text-emerald-600">{newStr}</span>
    </div>
  );
}

export function ChangelogPanel({ projectId }: ChangelogPanelProps) {
  const [expanded, setExpanded] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [commentEntity, setCommentEntity] = useState<{ type: string; id: string } | null>(null);

  const { data, isLoading, refetch } = trpc.changelog.list.useQuery(
    { projectId, limit: 30 },
    { enabled: expanded }
  );

  const addComment = trpc.changelog.addComment.useMutation({
    onSuccess: () => {
      setCommentText("");
      setCommentEntity(null);
      refetch();
      toast.success("Comment added");
    },
  });

  const entries = data?.entries ?? [];

  return (
    <div className="rounded-2xl border border-neutral-200/60 bg-white shadow-sm">
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="flex items-center justify-between w-full px-5 py-4 text-left"
      >
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-neutral-400" />
          <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider">
            Change History
          </span>
        </div>
        {expanded ? (
          <ChevronDown className="h-4 w-4 text-neutral-400" />
        ) : (
          <ChevronRight className="h-4 w-4 text-neutral-400" />
        )}
      </button>

      {expanded && (
        <div className="px-5 pb-5">
          {isLoading && (
            <div className="py-4 text-center text-sm text-neutral-400">Loading…</div>
          )}

          {!isLoading && entries.length === 0 && (
            <div className="py-4 text-center text-sm text-neutral-400">No changes recorded yet</div>
          )}

          {entries.length > 0 && (
            <div className="space-y-0.5">
              {entries.map((entry) => (
                <div
                  key={entry.id}
                  className="flex gap-3 py-2 border-l-2 border-neutral-100 pl-3 hover:bg-neutral-50 rounded-r-lg transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-medium text-neutral-800">
                        {formatAction(entry.action, entry.entityType, entry.field)}
                      </span>
                      <span className="inline-flex items-center px-1.5 py-0 rounded text-[9px] font-medium bg-neutral-100 text-neutral-500">
                        {entry.entityType}
                      </span>
                    </div>

                    {entry.field && entry.oldValue != null && entry.newValue != null && (
                      <DiffDisplay oldValue={entry.oldValue} newValue={entry.newValue} />
                    )}

                    {entry.comment && (
                      <div className="flex items-start gap-1 mt-0.5">
                        <MessageSquare className="h-3 w-3 text-neutral-300 mt-0.5 shrink-0" />
                        <span className="text-[11px] text-neutral-500 italic">{entry.comment}</span>
                      </div>
                    )}

                    <div className="flex items-center gap-2 mt-1 text-[10px] text-neutral-400">
                      <User className="h-2.5 w-2.5" />
                      <span>{entry.user.name}</span>
                      <Clock className="h-2.5 w-2.5 ml-1" />
                      <span>{new Date(entry.createdAt).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {data?.nextCursor && (
            <div className="mt-3 text-center">
              <button className="text-xs text-neutral-400 hover:text-neutral-600">
                Load more…
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
