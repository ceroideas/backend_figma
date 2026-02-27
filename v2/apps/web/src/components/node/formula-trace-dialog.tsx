"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc-client";
import { ChevronRight, ChevronDown, Variable, Hash, ArrowRight } from "lucide-react";
import type { FormulaTraceNode } from "@ztris/shared";

interface FormulaTraceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  nodeId: string;
  nodeName: string;
  projectId: string;
  sceneryName: string;
  year: string | number;
}

function SourceBadge({ source }: { source: string }) {
  const colors: Record<string, string> = {
    scenery: "bg-blue-50 text-blue-700",
    distribution: "bg-purple-50 text-purple-700",
    "strategy-override": "bg-amber-50 text-amber-700",
    default: "bg-neutral-100 text-neutral-500",
  };
  return (
    <span className={`inline-flex items-center px-1.5 py-0 rounded text-[10px] font-medium ${colors[source] ?? colors.default}`}>
      {source}
    </span>
  );
}

function TraceNodeRow({ node, depth = 0 }: { node: FormulaTraceNode; depth?: number }) {
  const [expanded, setExpanded] = useState(depth < 2);
  const hasChildren = node.children && node.children.length > 0;

  return (
    <div>
      <div
        className="flex items-center gap-2 py-1.5 hover:bg-neutral-50 rounded-lg px-2 cursor-pointer"
        style={{ paddingLeft: `${depth * 20 + 8}px` }}
        onClick={() => hasChildren && setExpanded(!expanded)}
      >
        {hasChildren ? (
          expanded ? (
            <ChevronDown className="h-3.5 w-3.5 text-neutral-400 shrink-0" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 text-neutral-400 shrink-0" />
          )
        ) : (
          <span className="w-3.5" />
        )}

        {node.nodeType === "VARIABLE" ? (
          <Variable className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
        ) : (
          <Hash className="h-3.5 w-3.5 text-teal-400 shrink-0" />
        )}

        <span className="text-sm font-medium text-neutral-800 truncate">{node.nodeName}</span>
        <ArrowRight className="h-3 w-3 text-neutral-300 shrink-0" />
        <span className="text-sm font-mono tabular-nums text-neutral-900">
          {node.value.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </span>
        <SourceBadge source={node.source} />

        {node.distribution && (
          <span className="text-[10px] text-neutral-400 ml-1">
            {node.distribution.name}
            {Object.keys(node.distribution.params).length > 0 && (
              <>({Object.entries(node.distribution.params).map(([k, v]) => `${k}=${v}`).join(", ")})</>
            )}
          </span>
        )}
      </div>

      {hasChildren && expanded && (
        <div>
          {node.children!.map((child, i) => (
            <TraceNodeRow key={`${child.nodeId}-${i}`} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export function FormulaTraceDialog({
  open,
  onOpenChange,
  nodeId,
  nodeName,
  projectId,
  sceneryName,
  year,
}: FormulaTraceDialogProps) {
  const { data, isLoading } = trpc.formula.trace.useQuery(
    { nodeId, sceneryName, year: String(year) },
    { enabled: open }
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl w-full max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Variable className="h-5 w-5 text-indigo-500" />
            Trace: {nodeName}
          </DialogTitle>
        </DialogHeader>

        {isLoading && (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-neutral-200 border-t-neutral-600" />
          </div>
        )}

        {data && (
          <div className="space-y-4">
            {/* Expression */}
            <div className="rounded-lg bg-neutral-50 border border-neutral-200/60 p-3">
              <div className="text-[10px] font-medium text-neutral-400 uppercase tracking-wider mb-1">
                Expression
              </div>
              <code className="text-sm font-mono text-neutral-800 break-all">
                {data.expression}
              </code>
              <div className="mt-2 flex items-center gap-2">
                <span className="text-[10px] text-neutral-400">Result:</span>
                <span className="text-base font-semibold tabular-nums text-neutral-900">
                  {data.finalValue.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <span className="text-[10px] text-neutral-400">Depth: {data.depth}</span>
              </div>
            </div>

            {/* Tree */}
            <div>
              <div className="text-[10px] font-medium text-neutral-400 uppercase tracking-wider mb-2">
                Dependency Tree
              </div>
              <div className="rounded-lg border border-neutral-200/60 bg-white divide-y divide-neutral-100">
                {data.tree.map((node, i) => (
                  <TraceNodeRow key={`${node.nodeId}-${i}`} node={node} />
                ))}
              </div>
            </div>
          </div>
        )}

        {!isLoading && !data && (
          <div className="text-center py-8 text-sm text-neutral-400">
            No trace data available
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
