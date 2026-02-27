"use client";

import { useMemo } from "react";
import { Sheet, SheetHeader, SheetTitle, SheetContent } from "@/components/ui/sheet";
import {
  Info,
  Hash,
  Layers,
  Calendar,
  Clock,
  Zap,
  BarChart3,
  CheckCircle2,
  XCircle,
  Copy,
} from "lucide-react";
import { toast } from "sonner";

interface RunMetadataDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  simulation: {
    id: string;
    slug: string;
    name: string | null;
    description: string | null;
    steps: number | null;
    sceneryName: string | null;
    year: string | null;
    executionTime: number | null;
    modelSnapshot: unknown;
    createdAt: string | Date;
    strategyProfileId: string | null;
  };
  strategyProfile?: { name: string; color: string | null } | null;
}

function MetaRow({
  icon: Icon,
  label,
  value,
  mono = false,
  copyable = false,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string | React.ReactNode;
  mono?: boolean;
  copyable?: boolean;
}) {
  return (
    <div className="flex items-start gap-3 py-2">
      <Icon className="h-4 w-4 text-neutral-400 mt-0.5 shrink-0" />
      <div className="min-w-0 flex-1">
        <div className="text-[10px] font-medium text-neutral-400 uppercase tracking-wider">
          {label}
        </div>
        <div className={`text-sm text-neutral-800 mt-0.5 ${mono ? "font-mono tabular-nums" : ""}`}>
          {value}
          {copyable && typeof value === "string" && (
            <button
              type="button"
              className="ml-1.5 inline-flex items-center text-neutral-400 hover:text-neutral-600 transition-colors"
              onClick={() => {
                navigator.clipboard.writeText(value);
                toast.success("Copied to clipboard");
              }}
            >
              <Copy className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function SamplingBadge({ method }: { method: string }) {
  const labels: Record<string, { label: string; color: string }> = {
    mc: { label: "Monte Carlo", color: "bg-blue-50 text-blue-700" },
    lhs: { label: "Latin Hypercube", color: "bg-purple-50 text-purple-700" },
    "lhs-correlated": { label: "LHS + Iman-Conover", color: "bg-amber-50 text-amber-700" },
  };
  const config = labels[method] ?? { label: method, color: "bg-neutral-100 text-neutral-600" };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium ${config.color}`}>
      {config.label}
    </span>
  );
}

export function RunMetadataDrawer({
  open,
  onOpenChange,
  simulation,
  strategyProfile,
}: RunMetadataDrawerProps) {
  const snapshot = simulation.modelSnapshot as Record<string, unknown> | null;
  const samplingMethod = (snapshot?.sampling as any)?.method ?? (snapshot as any)?.samplingMethod ?? "mc";
  const autoStop = snapshot?.autoStop as { enabled?: boolean; cvTarget?: number; checkVaR?: boolean; varCvTarget?: number; batchSize?: number } | null;
  const convergence = snapshot?.convergence as { currentN?: number; meanCV?: number; varCV?: number; converged?: boolean } | null;
  const modelHash = (snapshot?.modelHash as string) ?? null;
  const seed = (snapshot?.seed as string) ?? null;

  const correlationInfo = useMemo(() => {
    const sampling = snapshot?.sampling as { correlationMatrix?: number[][]; correlationNodeIds?: string[] } | null;
    if (!sampling?.correlationMatrix) return null;
    return {
      size: sampling.correlationMatrix.length,
      nodeCount: sampling.correlationNodeIds?.length ?? 0,
    };
  }, [snapshot]);

  const stratOverrides = snapshot?.strategyOverrides as unknown[] | null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetHeader>
        <SheetTitle className="flex items-center gap-2">
          <Info className="h-5 w-5 text-neutral-400" />
          Run Metadata
        </SheetTitle>
      </SheetHeader>
      <SheetContent>
        <div className="space-y-1 divide-y divide-neutral-100">
          {/* Identity */}
          <div className="pb-3">
            <MetaRow
              icon={Layers}
              label="Simulation"
              value={simulation.name ?? `Simulation #${simulation.id.slice(0, 8)}`}
            />
            <MetaRow icon={Hash} label="ID" value={simulation.slug} mono copyable />
            <MetaRow
              icon={Calendar}
              label="Created"
              value={new Date(simulation.createdAt).toLocaleString()}
            />
          </div>

          {/* Configuration */}
          <div className="py-3">
            <div className="text-[10px] font-medium text-neutral-400 uppercase tracking-wider mb-2">
              Configuration
            </div>
            <MetaRow
              icon={BarChart3}
              label="Iterations"
              value={simulation.steps?.toLocaleString("de-DE") ?? "—"}
              mono
            />
            {simulation.sceneryName && (
              <MetaRow icon={Layers} label="Scenery" value={simulation.sceneryName} />
            )}
            {simulation.year && (
              <MetaRow icon={Calendar} label="Year" value={simulation.year} />
            )}
            <MetaRow
              icon={Zap}
              label="Sampling Method"
              value={<SamplingBadge method={samplingMethod} />}
            />
            {simulation.executionTime != null && (
              <MetaRow
                icon={Clock}
                label="Execution Time"
                value={`${simulation.executionTime.toFixed(2)}s`}
                mono
              />
            )}
          </div>

          {/* Model Hash */}
          {modelHash && (
            <div className="py-3">
              <MetaRow icon={Hash} label="Model Hash" value={modelHash} mono copyable />
            </div>
          )}

          {/* Auto-Stop */}
          {autoStop?.enabled && (
            <div className="py-3">
              <div className="text-[10px] font-medium text-neutral-400 uppercase tracking-wider mb-2">
                Auto-Stop Configuration
              </div>
              <div className="text-xs text-neutral-600 space-y-1">
                <div>CV Target: {autoStop.cvTarget}</div>
                {autoStop.checkVaR && <div>VaR CV Target: {autoStop.varCvTarget}</div>}
                {autoStop.batchSize && <div>Batch Size: {autoStop.batchSize}</div>}
              </div>
            </div>
          )}

          {/* Convergence */}
          {convergence && (
            <div className="py-3">
              <div className="text-[10px] font-medium text-neutral-400 uppercase tracking-wider mb-2">
                Convergence
              </div>
              <div className="flex items-center gap-2 mb-2">
                {convergence.converged ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                ) : (
                  <XCircle className="h-4 w-4 text-amber-500" />
                )}
                <span className="text-sm font-medium text-neutral-700">
                  {convergence.converged ? "Converged" : "Not converged"}
                </span>
              </div>
              <div className="text-xs text-neutral-600 space-y-1">
                {convergence.currentN != null && (
                  <div>Iterations: {convergence.currentN.toLocaleString("de-DE")}</div>
                )}
                {convergence.meanCV != null && (
                  <div>Mean CV: {convergence.meanCV.toFixed(4)}</div>
                )}
                {convergence.varCV != null && (
                  <div>VaR CV: {convergence.varCV.toFixed(4)}</div>
                )}
              </div>
            </div>
          )}

          {/* Correlation */}
          {correlationInfo && (
            <div className="py-3">
              <div className="text-[10px] font-medium text-neutral-400 uppercase tracking-wider mb-2">
                Correlation
              </div>
              <div className="text-xs text-neutral-600">
                {correlationInfo.size}x{correlationInfo.size} matrix ({correlationInfo.nodeCount} nodes)
              </div>
            </div>
          )}

          {/* Strategy */}
          {strategyProfile && (
            <div className="py-3">
              <div className="text-[10px] font-medium text-neutral-400 uppercase tracking-wider mb-2">
                Strategy
              </div>
              <div className="flex items-center gap-2">
                <span
                  className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold text-white"
                  style={{ backgroundColor: strategyProfile.color || "#14b8a6" }}
                >
                  {strategyProfile.name}
                </span>
                {stratOverrides && (
                  <span className="text-[11px] text-neutral-400">
                    {stratOverrides.length} override{stratOverrides.length !== 1 ? "s" : ""}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Seed */}
          <div className="py-3">
            <MetaRow
              icon={Hash}
              label="Seed"
              value={seed ?? "Random (not recorded)"}
              mono={!!seed}
              copyable={!!seed}
            />
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
