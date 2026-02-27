"use client";

import { Calendar, User, FileText, Lock, Beaker } from "lucide-react";

interface AssumptionCardProps {
  node: {
    id: string;
    name: string;
    type: string;
    unit: string | null;
    distributionShape: unknown;
    assumptionSource: string | null;
    assumptionOwner: string | null;
    assumptionNotes: string | null;
    constraintMin: number | null;
    constraintMax: number | null;
    fitMethod: string | null;
    lastValidatedAt: string | Date | null;
  };
  color?: string;
}

/* Brand teal default */
const DEFAULT_COLOR = "#0d9488";

export function AssumptionCard({ node, color }: AssumptionCardProps) {
  const shapes = node.distributionShape as Array<{ name: string; [k: string]: unknown }> | null;
  const dist = shapes?.[0];
  const distName = dist?.name ?? "None";

  const hasConstraints = node.constraintMin != null || node.constraintMax != null;
  const hasMetadata = node.assumptionSource || node.assumptionOwner || node.fitMethod || node.assumptionNotes;

  const baseColor = color ?? DEFAULT_COLOR;

  return (
    <div
      className="relative rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:shadow-black/10 hover:-translate-y-0.5 transition-all duration-300"
      style={{
        background: `linear-gradient(135deg, ${baseColor} 0%, ${baseColor}cc 100%)`,
      }}
    >
      {/* Dark bottom overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent pointer-events-none" />

      <div className="relative p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h4 className="text-sm font-semibold text-white truncate drop-shadow-sm">{node.name}</h4>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="text-[10px] px-1.5 py-0 rounded-md bg-white/15 text-white/70 font-medium">
                {node.type}
              </span>
              {node.type === "CONSTANT" && (
                <span className="text-[10px] px-1.5 py-0 rounded-md bg-white/10 text-white/60 font-medium">
                  {distName}
                </span>
              )}
              {node.unit && (
                <span className="text-[10px] text-white/40">{node.unit}</span>
              )}
            </div>
          </div>
        </div>

        {/* Distribution params */}
        {dist && node.type === "CONSTANT" && (
          <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1">
            {Object.entries(dist)
              .filter(([k, v]) => k !== "name" && k !== "type" && v !== 0 && v !== "0" && v != null)
              .map(([k, v]) => (
                <span key={k} className="text-[11px] text-white/50">
                  <span className="font-medium text-white/70">{k}</span>: {String(v)}
                </span>
              ))}
          </div>
        )}

        {/* Constraints */}
        {hasConstraints && (
          <div className="mt-2 flex items-center gap-2 text-[11px] text-white/50">
            <Lock className="h-3 w-3 text-white/40 shrink-0" />
            <span>
              {node.constraintMin != null && `Min: ${node.constraintMin}`}
              {node.constraintMin != null && node.constraintMax != null && " · "}
              {node.constraintMax != null && `Max: ${node.constraintMax}`}
            </span>
          </div>
        )}

        {/* Metadata */}
        {hasMetadata && (
          <div className="mt-3 space-y-1.5 border-t border-white/10 pt-2.5">
            {node.assumptionSource && (
              <div className="flex items-center gap-1.5 text-[11px] text-white/50">
                <FileText className="h-3 w-3 text-white/40 shrink-0" />
                <span>{node.assumptionSource}</span>
              </div>
            )}
            {node.assumptionOwner && (
              <div className="flex items-center gap-1.5 text-[11px] text-white/50">
                <User className="h-3 w-3 text-white/40 shrink-0" />
                <span>{node.assumptionOwner}</span>
              </div>
            )}
            {node.fitMethod && (
              <div className="flex items-center gap-1.5 text-[11px] text-white/50">
                <Beaker className="h-3 w-3 text-white/40 shrink-0" />
                <span>{node.fitMethod}</span>
              </div>
            )}
            {node.lastValidatedAt && (
              <div className="flex items-center gap-1.5 text-[11px] text-white/50">
                <Calendar className="h-3 w-3 text-white/40 shrink-0" />
                <span>Validated {new Date(node.lastValidatedAt).toLocaleDateString()}</span>
              </div>
            )}
            {node.assumptionNotes && (
              <p className="text-[11px] text-white/40 italic mt-1">{node.assumptionNotes}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
