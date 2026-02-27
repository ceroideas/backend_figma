"use client";

import { use, useState, useMemo, useEffect, useCallback } from "react";
import { trpc } from "@/lib/trpc-client";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { staggerContainer, staggerItem, fadeUp } from "@/lib/motion";
import {
  Plus,
  Trash2,
  Download,
  RotateCcw,
  Eye,
  Activity,
  ChevronLeft,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import { ztris } from "@/lib/ztris-palette";
import { exportToCsv } from "@/lib/export-csv";
import { useRouter } from "next/navigation";
import { ExportPdfButton } from "@/components/simulation/export-pdf-button";
import { computeRiskMetrics } from "@ztris/shared";
import { SimulationCard } from "@/components/simulation/simulation-card";
import { SimulationConfigDialog } from "@/components/simulation/simulation-config-dialog";
import { CompareSelector } from "@/components/simulation/compare-selector";
import { EvidencePackDialog } from "@/components/simulation/evidence-pack-dialog";
import { ArrowUpDown, FileText } from "lucide-react";
import { SimulationDetailView } from "./SimulationDetailView";
import { NodeValuesModal } from "./NodeValuesModal";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EducationButton } from "@/components/education/education-button";

export default function SimulatePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const searchParams = useSearchParams();

  // Core state — browse vs detail
  const [selectedId, setSelectedId] = useState<string | null>(() => {
    return searchParams.get("sim") ?? null;
  });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [explorerOpen, setExplorerOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [evidencePackOpen, setEvidencePackOpen] = useState(false);
  const router = useRouter();

  // Strategy pre-selection from URL
  const initialStrategyId = useMemo(() => {
    return searchParams.get("strategy") ?? null;
  }, [searchParams]);

  // Auto-open dialog when ?strategy= is present
  useEffect(() => {
    if (initialStrategyId) {
      setDialogOpen(true);
    }
  }, [initialStrategyId]);

  // Data queries
  const { data: project } = trpc.project.getBySlug.useQuery({ slug });
  const { data: simulations } = trpc.simulation.list.useQuery(
    { projectId: project?.id! },
    { enabled: !!project?.id }
  );
  const { data: strategyProfiles } = trpc.strategy.list.useQuery(
    { projectId: project?.id! },
    { enabled: !!project?.id }
  );
  const utils = trpc.useUtils();

  const deleteSimulation = trpc.simulation.delete.useMutation({
    onSuccess: () => {
      if (project?.id) utils.simulation.list.invalidate({ projectId: project.id });
      if (selectedId === deleteId) setSelectedId(null);
      setDeleteId(null);
      toast.success("Simulation deleted");
    },
  });

  const constantNodes = useMemo(() => {
    if (!project?.nodes) return [];
    return project.nodes.filter((n) => n.type === "CONSTANT");
  }, [project]);

  // Get currently selected simulation from list data (for compact hero metadata)
  const selectedSim = useMemo(() => {
    if (!selectedId || !simulations) return null;
    return simulations.find((s) => s.id === selectedId) ?? null;
  }, [selectedId, simulations]);

  // For CSV export / node explorer from the detail view, we fetch full data
  const { data: selectedSimFull } = trpc.simulation.getById.useQuery(
    { id: selectedId! },
    { enabled: selectedId !== null }
  );

  const handleSimulationCreated = useCallback((simId: string) => {
    setSelectedId(simId);
    setDialogOpen(false);
  }, []);

  const handleBack = useCallback(() => {
    setSelectedId(null);
  }, []);

  const handleExportCsv = useCallback(() => {
    if (!selectedSimFull) return;
    const csvData = (selectedSimFull.csvData as Record<string, number>[]) ?? [];
    exportToCsv(csvData, selectedSimFull.name ?? undefined);
  }, [selectedSimFull]);

  const handleRerun = useCallback(() => {
    setDialogOpen(true);
  }, []);

  // Loading state
  if (!project) {
    return (
      <div className="flex items-center justify-center min-h-[100dvh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-neutral-100 animate-pulse" />
          <span className="text-sm text-neutral-400">Loading simulation…</span>
        </div>
      </div>
    );
  }

  const simCount = simulations?.length ?? 0;
  const selectedColor = selectedSim?.color ?? ztris.teal[500];
  const hasCsvData = selectedSimFull?.csvData && (selectedSimFull.csvData as any[]).length > 0;

  // PDF export stats
  const pdfStats = useMemo(() => {
    if (!selectedSimFull?.samples) return null;
    const samples = selectedSimFull.samples as number[];
    if (!samples.length) return null;
    const sorted = [...samples].sort((a, b) => a - b);
    const n = sorted.length;
    const mean = sorted.reduce((a, b) => a + b, 0) / n;
    const median = n % 2 === 0 ? (sorted[n / 2 - 1] + sorted[n / 2]) / 2 : sorted[Math.floor(n / 2)];
    const variance = sorted.reduce((sum, v) => sum + (v - mean) ** 2, 0) / n;
    const risk = computeRiskMetrics(samples);
    return {
      stats: { mean, median, stdDev: Math.sqrt(variance), min: sorted[0], max: sorted[n - 1], p5: sorted[Math.floor(n * 0.05)], p95: sorted[Math.floor(n * 0.95)] },
      riskMetrics: risk,
      percentiles: selectedSimFull.operationData
        ? Object.fromEntries([0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((p, i) => [String(p), (selectedSimFull.operationData as number[])[i] ?? 0]))
        : null,
    };
  }, [selectedSimFull]);

  return (
    <div className="flex flex-col h-screen">
      {/* ── Hero Section — full when browsing, compact when viewing detail ── */}
      <AnimatePresence mode="wait">
        {selectedId && selectedSim ? (
          <motion.div
            key="compact-hero"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="relative shrink-0 overflow-hidden"
          >
            {project.thumb && (
              <img
                src={project.thumb}
                alt=""
                className="absolute inset-0 w-full h-full object-cover opacity-15 blur-sm scale-105"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-neutral-900/95 via-neutral-800/90 to-neutral-900/95" />

            <div className="relative flex items-center justify-between px-8 lg:px-10 py-4">
              {/* Left: back button + identity */}
              <div className="flex items-center gap-3">
                <button
                  onClick={handleBack}
                  className="flex items-center justify-center w-9 h-9 rounded-xl bg-white/10 text-white/70 hover:bg-white/20 hover:text-white transition-all"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <div
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: selectedColor, boxShadow: `0 0 8px ${selectedColor}80` }}
                />
                <div>
                  <h2 className="text-lg font-bold text-white leading-tight">
                    {selectedSim.name ?? "Untitled Simulation"}
                  </h2>
                  <p className="text-xs text-white/40 mt-0.5">
                    {selectedSim.steps?.toLocaleString("de-DE")} steps
                    {selectedSim.sceneryName ? ` · ${selectedSim.sceneryName}` : ""}
                    {selectedSim.year ? ` · ${selectedSim.year}` : ""}
                    {selectedSim.executionTime ? ` · ${selectedSim.executionTime.toFixed(1)}s` : ""}
                  </p>
                </div>
              </div>

              {/* Right: actions */}
              <div className="flex items-center gap-2">
                {hasCsvData && (
                  <button
                    onClick={handleExportCsv}
                    className="flex items-center gap-1.5 rounded-xl bg-white/10 px-4 py-2 text-xs font-medium text-white/80 hover:bg-white/20 hover:text-white transition-all border border-white/5"
                  >
                    <Download className="h-3 w-3" />
                    CSV
                  </button>
                )}
                {pdfStats && selectedSimFull && (
                  <ExportPdfButton
                    projectName={project.name}
                    simulation={selectedSimFull as any}
                    stats={pdfStats.stats}
                    riskMetrics={pdfStats.riskMetrics}
                    percentiles={pdfStats.percentiles}
                  />
                )}
                {hasCsvData && (
                  <button
                    onClick={() => setExplorerOpen(true)}
                    className="flex items-center gap-1.5 rounded-xl bg-teal-500/20 px-4 py-2 text-xs font-medium text-teal-300 hover:bg-teal-500/30 hover:text-teal-200 transition-all border border-teal-500/10"
                  >
                    <Eye className="h-3 w-3" />
                    Explore
                  </button>
                )}
                {(simulations?.length ?? 0) > 1 && (
                  <button
                    onClick={() => setCompareOpen(true)}
                    className="flex items-center gap-1.5 rounded-xl bg-indigo-500/20 px-4 py-2 text-xs font-medium text-indigo-300 hover:bg-indigo-500/30 hover:text-indigo-200 transition-all border border-indigo-500/10"
                  >
                    <ArrowUpDown className="h-3 w-3" />
                    Compare
                  </button>
                )}
                {pdfStats && selectedSimFull && (
                  <button
                    onClick={() => setEvidencePackOpen(true)}
                    className="flex items-center gap-1.5 rounded-xl bg-violet-500/20 px-4 py-2 text-xs font-medium text-violet-300 hover:bg-violet-500/30 hover:text-violet-200 transition-all border border-violet-500/10"
                  >
                    <FileText className="h-3 w-3" />
                    Evidence Pack
                  </button>
                )}
                <button
                  onClick={handleRerun}
                  className="flex items-center gap-1.5 rounded-xl bg-white/10 px-4 py-2 text-xs font-medium text-white/80 hover:bg-white/20 hover:text-white transition-all border border-white/5"
                >
                  <RotateCcw className="h-3 w-3" />
                  Re-run
                </button>
                <button
                  onClick={() => setDeleteId(selectedId)}
                  className="flex items-center justify-center w-8 h-8 rounded-xl text-white/40 hover:text-red-400 hover:bg-white/10 transition-all"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="full-hero"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="relative shrink-0 overflow-hidden"
          >
            {project.thumb && (
              <img
                src={project.thumb}
                alt=""
                className="absolute inset-0 w-full h-full object-cover opacity-20 blur-sm scale-105"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-br from-neutral-900/95 via-neutral-800/90 to-neutral-900/95" />
            <div
              className="absolute inset-0 opacity-30"
              style={{
                background:
                  "radial-gradient(ellipse 80% 50% at 20% 40%, rgba(20,184,166,0.3), transparent), radial-gradient(ellipse 60% 40% at 80% 60%, rgba(6,182,212,0.15), transparent)",
              }}
            />
            <div
              className="absolute inset-0 opacity-[0.04]"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)",
                backgroundSize: "40px 40px",
              }}
            />

            <motion.div
              className="relative px-8 lg:px-10 pt-10 pb-8"
              variants={staggerContainer(0.08)}
              initial="hidden"
              animate="visible"
            >
              {/* Top row: tag + actions */}
              <motion.div variants={staggerItem} className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2.5">
                  <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-teal-500/20 backdrop-blur-sm">
                    <Activity className="h-4 w-4 text-teal-400" />
                  </div>
                  <span className="text-xs font-semibold text-teal-400/80 uppercase tracking-widest">
                    {project.name}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <EducationButton pageSlug="simulate" />
                  <button
                    onClick={() => setDialogOpen(true)}
                    className="flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-sm px-5 py-2.5 text-sm font-medium text-white border border-white/10 hover:bg-white/20 transition-all"
                  >
                    <Plus className="h-4 w-4" />
                    New Simulation
                  </button>
                </div>
              </motion.div>

              {/* Title */}
              <motion.h1
                variants={staggerItem}
                className="text-4xl lg:text-5xl font-bold text-white tracking-tight leading-[1.1] max-w-2xl"
              >
                Run the numbers.
                <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-cyan-300">
                  See every outcome.
                </span>
              </motion.h1>

              <motion.p
                variants={staggerItem}
                className="mt-4 text-base text-white/50 max-w-lg leading-relaxed"
              >
                Monte Carlo simulation across your financial model. Quantify risk and explore the full distribution of outcomes.
              </motion.p>

              {/* Stats row */}
              {simCount > 0 && (
                <motion.div variants={staggerItem} className="mt-6 flex items-center gap-8">
                  <div>
                    <p className="text-2xl font-bold text-white tabular-nums">{simCount}</p>
                    <p className="text-[11px] text-white/40 uppercase tracking-wider mt-0.5">
                      {simCount === 1 ? "Simulation" : "Simulations"}
                    </p>
                  </div>
                  <div className="w-px h-8 bg-white/10" />
                  <div>
                    <p className="text-2xl font-bold text-white tabular-nums">{constantNodes.length}</p>
                    <p className="text-[11px] text-white/40 uppercase tracking-wider mt-0.5">Variables</p>
                  </div>
                </motion.div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Main Content ── */}
      <div className="flex-1 overflow-auto p-6 lg:p-8 bg-neutral-50/50">
        <AnimatePresence mode="wait">
          {selectedId ? (
            <SimulationDetailView
              key={`detail-${selectedId}`}
              simulationId={selectedId}
              projectId={project.id}
              project={project}
              strategyProfile={selectedSim?.strategyProfile as any}
            />
          ) : (
            <motion.div
              key="card-grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {simulations && simulations.length > 0 ? (
                <motion.div
                  className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4"
                  variants={staggerContainer(0.06)}
                  initial="hidden"
                  animate="visible"
                >
                  {simulations.map((sim) => (
                    <SimulationCard
                      key={sim.id}
                      id={sim.id}
                      name={sim.name ?? `Simulation #${sim.id}`}
                      color={sim.color ?? ztris.teal[500]}
                      chartImage={sim.chartImage}
                      steps={sim.steps ?? 1000}
                      sceneryName={sim.sceneryName}
                      year={sim.year}
                      executionTime={sim.executionTime}
                      strategyProfile={sim.strategyProfile as any}
                      projectThumb={project.thumb}
                      isSelected={false}
                      onClick={() => setSelectedId(sim.id)}
                    />
                  ))}
                </motion.div>
              ) : (
                <div className="rounded-2xl border border-neutral-200/60 bg-neutral-50 p-16 text-center max-w-lg mx-auto">
                  <div className="w-16 h-16 rounded-2xl bg-neutral-100 flex items-center justify-center mx-auto mb-5">
                    <Activity className="h-8 w-8 text-neutral-300" />
                  </div>
                  <h3 className="text-lg font-semibold text-neutral-700 mb-2">No simulations yet</h3>
                  <p className="text-sm text-neutral-400 max-w-xs mx-auto">
                    Click &quot;New Simulation&quot; to run Monte Carlo analysis and explore the full distribution of outcomes.
                  </p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Simulation config dialog */}
      <SimulationConfigDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        projectId={project.id}
        project={project}
        strategyProfiles={(strategyProfiles ?? []) as any}
        initialStrategyId={initialStrategyId}
        onSimulationCreated={handleSimulationCreated}
      />

      {/* Delete confirmation */}
      <ConfirmDialog
        open={deleteId !== null}
        title="Delete Simulation"
        message="Are you sure you want to delete this simulation? This cannot be undone."
        confirmLabel="Delete"
        confirmClassName="bg-red-600 text-white hover:bg-red-700"
        isPending={deleteSimulation.isPending}
        pendingLabel="Deleting..."
        onConfirm={() => deleteId && deleteSimulation.mutate({ id: deleteId })}
        onCancel={() => setDeleteId(null)}
      />

      {/* Node Values Explorer Modal */}
      <NodeValuesModal
        open={explorerOpen}
        onOpenChange={setExplorerOpen}
        csvData={selectedSimFull ? ((selectedSimFull.csvData as Record<string, number>[]) ?? []) : []}
        samples={selectedSimFull ? ((selectedSimFull.samples as number[]) ?? []) : []}
        selectedColor={selectedColor}
      />

      {/* Compare Selector */}
      {selectedId && simulations && (
        <CompareSelector
          open={compareOpen}
          onOpenChange={setCompareOpen}
          simulations={simulations as any}
          currentId={selectedId}
          onSelect={(aId, bId) => {
            router.push(`/project/${slug}/simulate/compare?a=${aId}&b=${bId}`);
          }}
        />
      )}

      {/* Evidence Pack Dialog */}
      {pdfStats && selectedSimFull && project && (
        <EvidencePackDialog
          open={evidencePackOpen}
          onOpenChange={setEvidencePackOpen}
          options={{
            projectName: project.name,
            projectSlug: slug,
            simulationName: selectedSimFull.name ?? "Simulation",
            simulationId: selectedSimFull.id,
            steps: selectedSimFull.steps ?? 0,
            sceneryName: selectedSimFull.sceneryName ?? "",
            year: selectedSimFull.year ?? "",
            samplingMethod: (selectedSimFull.modelSnapshot as any)?.sampling?.method,
            modelHash: (selectedSimFull.modelSnapshot as any)?.modelHash,
            seed: (selectedSimFull.modelSnapshot as any)?.seed,
            riskMetrics: pdfStats.riskMetrics,
            samples: (selectedSimFull.samples as number[]) ?? [],
          }}
        />
      )}
    </div>
  );
}
