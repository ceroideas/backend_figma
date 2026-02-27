"use client";

import { use, useState, useMemo, useCallback, useRef, useEffect } from "react";
import { trpc } from "@/lib/trpc-client";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { motion, AnimatePresence, LayoutGroup } from "framer-motion";
import {
  staggerContainer,
  staggerItem,
  layoutSpring,
  cardDeselect,
  detailCascade,
  detailCascadeContainer,
} from "@/lib/motion";
import {
  Plus,
  Trash2,
  Pencil,
  Play,
  Lightbulb,
  FileText,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  Minus,
  Sparkles,
  ChevronLeft,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { StrategyProfileCard } from "@/components/strategy/strategy-profile-card";
import { StrategyProfileDialog } from "@/components/strategy/strategy-profile-dialog";
import {
  StrategyOverridesEditor,
  type OverrideRow,
} from "@/components/strategy/strategy-overrides-editor";
import { StrategyNarrativeEditor } from "@/components/strategy/strategy-narrative-editor";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { cn } from "@/lib/utils";

// ─── Helper: format number de-DE ────────────────────────────────────────────

function fmt(v: number, digits = 2): string {
  return v.toLocaleString("de-DE", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function computeNewValue(
  base: number,
  changeType: "absolute" | "percentage" | "override",
  changeValue: number
): number {
  switch (changeType) {
    case "absolute":
      return base + changeValue;
    case "percentage":
      return base * (1 + changeValue / 100);
    case "override":
      return changeValue;
  }
}

// ─── Override Card (read-only) ──────────────────────────────────────────────

function OverrideCard({ override }: { override: OverrideRow }) {
  const { nodeName, changeType, changeValue, rationale, baseValue } = override;
  const newValue =
    baseValue !== undefined
      ? computeNewValue(baseValue, changeType, changeValue)
      : undefined;
  const isPositive = newValue !== undefined && baseValue !== undefined && newValue >= baseValue;
  const pctChange =
    baseValue !== undefined && baseValue !== 0 && newValue !== undefined
      ? ((newValue - baseValue) / Math.abs(baseValue)) * 100
      : undefined;

  return (
    <motion.div
      variants={staggerItem}
      className="group relative rounded-xl border border-neutral-200/60 bg-white overflow-hidden transition-all duration-200 hover:shadow-md hover:border-neutral-300/80"
    >
      {/* Top accent bar */}
      <div
        className="h-1 w-full"
        style={{
          background: isPositive
            ? "linear-gradient(90deg, #14b8a6, #2dd4bf)"
            : "linear-gradient(90deg, #E07070, #f59e0b)",
        }}
      />

      <div className="p-4 space-y-3">
        {/* Header: node name + change type badge */}
        <div className="flex items-start justify-between gap-2">
          <h4 className="text-sm font-semibold text-neutral-900 leading-tight">
            {nodeName}
          </h4>
          <span
            className={cn(
              "shrink-0 inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded-full",
              changeType === "percentage"
                ? "bg-blue-50 text-blue-600"
                : changeType === "override"
                  ? "bg-amber-50 text-amber-600"
                  : "bg-teal-50 text-teal-600"
            )}
          >
            {changeType === "percentage" ? "%" : changeType === "override" ? "SET" : "+/-"}
          </span>
        </div>

        {/* Value comparison */}
        <div className="flex items-center gap-2">
          {baseValue !== undefined && newValue !== undefined ? (
            <>
              <span className="text-xs tabular-nums text-neutral-500 font-mono">
                {fmt(baseValue)}
              </span>
              <ArrowRight className="h-3 w-3 text-neutral-300 shrink-0" />
              <span
                className={cn(
                  "text-sm font-bold tabular-nums font-mono",
                  isPositive ? "text-teal-600" : "text-red-500"
                )}
              >
                {fmt(newValue)}
              </span>
              {pctChange !== undefined && changeType !== "percentage" && (
                <span
                  className={cn(
                    "text-[10px] font-medium tabular-nums ml-auto",
                    isPositive ? "text-teal-500" : "text-red-400"
                  )}
                >
                  {pctChange >= 0 ? "+" : ""}
                  {pctChange.toFixed(1)}%
                </span>
              )}
            </>
          ) : (
            <span className="text-xs text-neutral-400">
              {changeType === "percentage"
                ? `${changeValue >= 0 ? "+" : ""}${changeValue}%`
                : fmt(changeValue)}
            </span>
          )}
        </div>

        {/* Change indicator pill */}
        <div className="flex items-center gap-1.5">
          {isPositive ? (
            <TrendingUp className="h-3 w-3 text-teal-500" />
          ) : (
            <TrendingDown className="h-3 w-3 text-red-400" />
          )}
          <span className="text-[11px] text-neutral-500">
            {changeType === "percentage"
              ? `${changeValue >= 0 ? "+" : ""}${changeValue}% change`
              : changeType === "override"
                ? `Set to ${fmt(changeValue)}`
                : `${changeValue >= 0 ? "+" : ""}${fmt(changeValue)} absolute`}
          </span>
        </div>

        {/* Rationale */}
        {rationale && (
          <p className="text-xs text-neutral-400 italic border-t border-neutral-100 pt-2 leading-relaxed">
            {rationale}
          </p>
        )}
      </div>
    </motion.div>
  );
}

// ─── Main Page ──────────────────────────────────────────────────────────────

export default function StrategyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const router = useRouter();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState<{
    name: string;
    description?: string | null;
    color?: string | null;
    icon?: string | null;
    coverImage?: string | null;
  } | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [generatingCoverId, setGeneratingCoverId] = useState<string | null>(null);

  // Independent editing state for overrides
  const [editOverrides, setEditOverrides] = useState<OverrideRow[] | null>(null);
  const [isEditingOverrides, setIsEditingOverrides] = useState(false);

  // Auto-save narrative state
  const narrativeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [localNarrative, setLocalNarrative] = useState<string | null>(null);

  const { data: project } = trpc.project.getBySlug.useQuery({ slug });
  const { data: profiles } = trpc.strategy.list.useQuery(
    { projectId: project?.id! },
    { enabled: !!project?.id }
  );
  const { data: selectedProfile } = trpc.strategy.getById.useQuery(
    { id: selectedId! },
    { enabled: selectedId !== null }
  );
  const utils = trpc.useUtils();

  const createProfile = trpc.strategy.create.useMutation({
    onSuccess: (data) => {
      if (project?.id) utils.strategy.list.invalidate({ projectId: project.id });
      if (data) setSelectedId(data.id);
      setDialogOpen(false);
      toast.success("Strategy profile created");
    },
  });

  const updateProfile = trpc.strategy.update.useMutation({
    onSuccess: () => {
      if (project?.id) utils.strategy.list.invalidate({ projectId: project.id });
      utils.strategy.getById.invalidate({ id: selectedId! });
    },
  });

  // Sync local narrative when profile loads or changes
  useEffect(() => {
    if (selectedProfile) {
      setLocalNarrative(selectedProfile.narrative ?? "");
    }
  }, [selectedProfile]);

  // Auto-save narrative on change (debounced)
  const handleNarrativeChange = useCallback(
    (value: string) => {
      setLocalNarrative(value);

      if (narrativeTimerRef.current) {
        clearTimeout(narrativeTimerRef.current);
      }

      narrativeTimerRef.current = setTimeout(() => {
        if (selectedId) {
          updateProfile.mutate({ id: selectedId, narrative: value });
        }
      }, 1500);
    },
    [selectedId, updateProfile]
  );

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (narrativeTimerRef.current) {
        clearTimeout(narrativeTimerRef.current);
      }
    };
  }, []);

  const deleteProfile = trpc.strategy.delete.useMutation({
    onSuccess: () => {
      if (project?.id) utils.strategy.list.invalidate({ projectId: project.id });
      if (selectedId === deleteId) setSelectedId(null);
      setDeleteId(null);
      toast.success("Strategy profile deleted");
    },
  });

  // Derive available nodes for overrides editor
  const sceneryNames = useMemo(() => {
    if (!project?.sceneryNames) return [];
    return (project.sceneryNames as string[]) ?? [];
  }, [project]);

  const availableNodes = useMemo(() => {
    if (!project?.nodes) return [];
    return project.nodes
      .filter((n) => n.type === "CONSTANT" && n.status === 1)
      .map((n) => {
        let sceneryValue: number | undefined;
        if (n.sceneries?.length && sceneryNames.length) {
          const scenery = n.sceneries.find(
            (s: any) => s.name === sceneryNames[0]
          );
          if (scenery?.years) {
            const years = scenery.years as Record<string, number>;
            const firstYear = Object.keys(years)[0];
            if (firstYear) sceneryValue = years[firstYear];
          }
        }
        return {
          id: n.id,
          name: n.name,
          unit: n.unit,
          sceneryValue,
        };
      });
  }, [project, sceneryNames]);

  // Build overrides rows from selected profile
  const nodeBaseValueMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const n of availableNodes) {
      if (n.sceneryValue !== undefined) map.set(n.id, n.sceneryValue);
    }
    return map;
  }, [availableNodes]);

  const profileOverrides = useMemo((): OverrideRow[] => {
    if (!selectedProfile?.overrides) return [];
    return selectedProfile.overrides.map((o: any) => ({
      nodeId: o.nodeId,
      nodeName: o.node?.name ?? `Node #${o.nodeId}`,
      changeType: o.changeType as OverrideRow["changeType"],
      changeValue: o.changeValue,
      rationale: o.rationale ?? "",
      baseValue: nodeBaseValueMap.get(o.nodeId),
    }));
  }, [selectedProfile, nodeBaseValueMap]);

  const handleCreateProfile = () => {
    setEditingProfile(null);
    setDialogOpen(true);
  };

  const handleEditProfile = () => {
    if (!selectedProfile) return;
    setEditingProfile({
      name: selectedProfile.name,
      description: selectedProfile.description,
      color: selectedProfile.color,
      icon: selectedProfile.icon,
      coverImage: selectedProfile.coverImage,
    });
    setDialogOpen(true);
  };

  const handleDialogSave = (data: {
    name: string;
    description: string | null;
    color: string | null;
    icon: string | null;
    coverImage: string | null;
  }) => {
    if (editingProfile && selectedId) {
      updateProfile.mutate({ id: selectedId, ...data });
      setDialogOpen(false);
      toast.success("Strategy profile updated");
    } else {
      createProfile.mutate({ projectId: project!.id, ...data });
    }
  };

  const startEditingOverrides = () => {
    setEditOverrides(profileOverrides);
    setIsEditingOverrides(true);
  };

  const cancelEditingOverrides = () => {
    setEditOverrides(null);
    setIsEditingOverrides(false);
  };

  const saveOverrides = () => {
    if (!selectedId || !editOverrides) return;
    updateProfile.mutate(
      {
        id: selectedId,
        overrides: editOverrides.map((o) => ({
          nodeId: o.nodeId,
          changeType: o.changeType,
          changeValue: o.changeValue,
          rationale: o.rationale || undefined,
        })),
      },
      {
        onSuccess: () => {
          setIsEditingOverrides(false);
          setEditOverrides(null);
          toast.success("Overrides saved");
        },
      }
    );
  };

  const generateStrategyCover = useCallback(
    async (e: React.MouseEvent, profileId: string, profileName: string) => {
      e.stopPropagation();
      setGeneratingCoverId(profileId);
      try {
        const res = await fetch("/api/generate-strategy-cover", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            strategyProfileId: profileId,
            strategyName: profileName,
            projectName: project?.name,
          }),
        });
        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || "Failed to generate cover");
        }
        toast.success("Strategy cover generated!");
        if (project?.id) utils.strategy.list.invalidate({ projectId: project.id });
        if (selectedId === profileId) {
          utils.strategy.getById.invalidate({ id: profileId });
        }
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Failed to generate cover"
        );
      } finally {
        setGeneratingCoverId(null);
      }
    },
    [project, selectedId, utils]
  );

  const handleRunSimulation = useCallback(() => {
    if (!selectedId) return;
    router.push(`/project/${slug}/simulate?strategy=${selectedId}`);
  }, [selectedId, slug, router]);

  const handleBack = useCallback(() => {
    // Flush pending narrative save
    if (narrativeTimerRef.current) {
      clearTimeout(narrativeTimerRef.current);
      narrativeTimerRef.current = null;
    }
    if (selectedId && localNarrative !== null) {
      updateProfile.mutate({ id: selectedId, narrative: localNarrative });
    }
    setSelectedId(null);
    setIsEditingOverrides(false);
    setEditOverrides(null);
    setLocalNarrative(null);
  }, [selectedId, localNarrative, updateProfile]);

  if (!project) {
    return (
      <div className="flex items-center justify-center min-h-[100dvh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-neutral-100 animate-pulse" />
          <span className="text-sm text-neutral-400">Loading...</span>
        </div>
      </div>
    );
  }

  const profileCount = profiles?.length ?? 0;
  const totalOverrides = profiles?.reduce((acc, p) => acc + (p.overrides?.length ?? 0), 0) ?? 0;

  const detailId = selectedProfile ? String(selectedProfile.id) : null;
  const detailAccent = selectedProfile?.color || "#14b8a6";
  const detailBgImage = selectedProfile?.coverImage || project.thumb;

  return (
    <LayoutGroup id="strategy-page">
      <div className="flex flex-col h-screen">
        {/* ── Hero Section — full when browsing, compact toolbar when profile selected ── */}
        <AnimatePresence mode="wait">
          {selectedProfile ? (
            <motion.div
              key="compact-hero"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="relative shrink-0 overflow-hidden"
            >
              {/* Compact background */}
              {project.thumb && (
                <img
                  src={project.thumb}
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover opacity-15 blur-sm scale-105"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-r from-neutral-900/95 via-neutral-800/90 to-neutral-900/95" />

              <div className="relative flex items-center justify-between px-8 lg:px-10 py-4">
                {/* Left: back + profile name */}
                <div className="flex items-center gap-3">
                  <button
                    onClick={handleBack}
                    className="flex items-center justify-center w-9 h-9 rounded-xl bg-white/10 text-white/70 hover:bg-white/20 hover:text-white transition-all"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <div className="flex items-center gap-2">
                    {selectedProfile.icon && (
                      <span className="text-lg">{selectedProfile.icon}</span>
                    )}
                    <h2 className="text-sm font-semibold text-white truncate max-w-[200px]">
                      {selectedProfile.name}
                    </h2>
                  </div>
                </div>

                {/* Right: actions */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleEditProfile}
                    className="flex items-center gap-1.5 rounded-xl bg-white/10 px-4 py-2 text-xs font-medium text-white/80 hover:bg-white/20 hover:text-white transition-all border border-white/5"
                  >
                    <Pencil className="h-3 w-3" />
                    Edit
                  </button>
                  <button
                    onClick={handleRunSimulation}
                    className="flex items-center gap-1.5 rounded-xl bg-teal-500/20 px-4 py-2 text-xs font-medium text-teal-300 hover:bg-teal-500/30 hover:text-teal-200 transition-all border border-teal-500/10"
                  >
                    <Play className="h-3 w-3" />
                    Simulate
                  </button>
                  <button
                    onClick={() => setDeleteId(selectedProfile.id)}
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
              {/* Project cover as subtle background */}
              {project.thumb && (
                <img
                  src={project.thumb}
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover opacity-20 blur-sm scale-105"
                />
              )}
              {/* Background gradient mesh */}
              <div className="absolute inset-0 bg-gradient-to-br from-neutral-900/95 via-neutral-800/90 to-neutral-900/95" />
              <div
                className="absolute inset-0 opacity-30"
                style={{
                  background:
                    "radial-gradient(ellipse 80% 50% at 20% 40%, rgba(20,184,166,0.3), transparent), radial-gradient(ellipse 60% 40% at 80% 60%, rgba(6,182,212,0.15), transparent)",
                }}
              />
              {/* Subtle grid pattern */}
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
                      <Sparkles className="h-4 w-4 text-teal-400" />
                    </div>
                    <span className="text-xs font-semibold text-teal-400/80 uppercase tracking-widest">
                      {project.name}
                    </span>
                  </div>
                  <button
                    onClick={handleCreateProfile}
                    className="flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-sm px-5 py-2.5 text-sm font-medium text-white border border-white/10 hover:bg-white/20 transition-all"
                  >
                    <Plus className="h-4 w-4" />
                    New Strategy
                  </button>
                </motion.div>

                {/* Title */}
                <motion.h1
                  variants={staggerItem}
                  className="text-4xl lg:text-5xl font-bold text-white tracking-tight leading-[1.1] max-w-2xl"
                >
                  Shape the future.
                  <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-cyan-300">
                    Test every path.
                  </span>
                </motion.h1>

                <motion.p
                  variants={staggerItem}
                  className="mt-4 text-base text-white/50 max-w-lg leading-relaxed"
                >
                  Define strategic theses, override assumptions, and simulate risk-adjusted outcomes across your entire model.
                </motion.p>

                {/* Stats row */}
                {profileCount > 0 && (
                  <motion.div variants={staggerItem} className="mt-6 flex items-center gap-8">
                    <div>
                      <p className="text-2xl font-bold text-white tabular-nums">{profileCount}</p>
                      <p className="text-[11px] text-white/40 uppercase tracking-wider mt-0.5">
                        {profileCount === 1 ? "Strategy" : "Strategies"}
                      </p>
                    </div>
                    <div className="w-px h-8 bg-white/10" />
                    <div>
                      <p className="text-2xl font-bold text-white tabular-nums">{totalOverrides}</p>
                      <p className="text-[11px] text-white/40 uppercase tracking-wider mt-0.5">Overrides</p>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Main Content ── */}
        <div className="flex-1 overflow-auto p-6 lg:p-8 bg-neutral-50/50">
          <AnimatePresence mode="popLayout">
            {!selectedProfile ? (
              /* ── Profile grid (no profile selected) ── */
              <motion.div
                key="profile-grid"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                {profiles && profiles.length > 0 ? (
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
                    {profiles.map((p) => (
                      <motion.div
                        key={p.id}
                        animate={selectedId && selectedId !== p.id ? "deselected" : "visible"}
                        variants={cardDeselect}
                      >
                        <StrategyProfileCard
                          id={p.id}
                          name={p.name}
                          description={p.description}
                          color={p.color}
                          icon={p.icon}
                          coverImage={p.coverImage}
                          projectThumb={project.thumb}
                          overrideCount={p.overrides?.length ?? 0}
                          simulationCount={p._count.simulations}
                          isSelected={false}
                          onClick={() => {
                            setSelectedId(p.id);
                            setIsEditingOverrides(false);
                            setEditOverrides(null);
                            setLocalNarrative(null);
                          }}
                          onGenerateCover={(e) => generateStrategyCover(e, p.id, p.name)}
                          isGeneratingCover={generatingCoverId === p.id}
                          layoutIdPrefix={String(p.id)}
                        />
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-16 text-center max-w-lg mx-auto">
                    <div className="w-16 h-16 rounded-2xl bg-neutral-100 flex items-center justify-center mx-auto mb-5">
                      <Lightbulb className="h-8 w-8 text-neutral-300" />
                    </div>
                    <h3 className="text-lg font-semibold text-neutral-700 mb-2">
                      No strategies yet
                    </h3>
                    <p className="text-sm text-neutral-400 max-w-sm mx-auto leading-relaxed mb-6">
                      Build multi-variable theses and compare risk-adjusted outcomes across your model.
                    </p>
                    <button
                      onClick={handleCreateProfile}
                      className="inline-flex items-center gap-2 rounded-full bg-neutral-900 px-6 py-3 text-sm font-semibold text-white hover:bg-neutral-800 transition-colors"
                    >
                      <Plus className="h-4 w-4" />
                      Create First Strategy
                    </button>
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key={`detail-${selectedProfile.id}`}
                variants={detailCascadeContainer(0.3)}
                initial="hidden"
                animate="visible"
                exit="hidden"
                className="max-w-4xl mx-auto space-y-5"
              >
                {/* ── HERO CARD — shares layoutIds with grid card ── */}
                <motion.div
                  layoutId={`strategy-card-${detailId}`}
                  layout
                  style={{ borderRadius: 16 }}
                  transition={layoutSpring}
                  className="border border-neutral-200/60 bg-white overflow-hidden shadow-sm"
                >
                  <motion.div
                    layoutId={`strategy-cover-${detailId}`}
                    layout
                    transition={layoutSpring}
                    className="relative"
                  >
                    {detailBgImage ? (
                      <div className="relative h-48">
                        <motion.img
                          layoutId={`strategy-img-${detailId}`}
                          layout
                          transition={layoutSpring}
                          src={detailBgImage}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                        {!selectedProfile.coverImage && (
                          <div
                            className="absolute inset-0 mix-blend-overlay opacity-30"
                            style={{ backgroundColor: detailAccent }}
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-white via-white/40 to-transparent" />
                      </div>
                    ) : (
                      <motion.div
                        layoutId={`strategy-img-${detailId}`}
                        layout
                        transition={layoutSpring}
                        className="h-28"
                        style={{
                          background: `linear-gradient(135deg, ${detailAccent}40, ${detailAccent}10, transparent)`,
                        }}
                      />
                    )}
                  </motion.div>

                  <div className={cn("px-6 pb-6", detailBgImage ? "-mt-14 relative" : "-mt-2")}>
                    <div className="flex items-center gap-3 mb-1">
                      {selectedProfile.icon && (
                        <motion.span
                          layoutId={`strategy-icon-${detailId}`}
                          layout="position"
                          transition={layoutSpring}
                          className="text-3xl drop-shadow-sm"
                        >
                          {selectedProfile.icon}
                        </motion.span>
                      )}
                      <motion.div
                        layoutId={`strategy-dot-${detailId}`}
                        transition={layoutSpring}
                        className="w-3 h-3 rounded-full shrink-0 ring-2 ring-white shadow-sm"
                        style={{ backgroundColor: detailAccent }}
                      />
                      <motion.h2
                        layoutId={`strategy-name-${detailId}`}
                        layout="position"
                        transition={layoutSpring}
                        className="text-xl font-bold text-neutral-900"
                      >
                        {selectedProfile.name}
                      </motion.h2>
                    </div>
                    {selectedProfile.description && (
                      <motion.p
                        layoutId={`strategy-desc-${detailId}`}
                        layout="position"
                        transition={layoutSpring}
                        className="text-sm text-neutral-500 ml-0.5"
                      >
                        {selectedProfile.description}
                      </motion.p>
                    )}
                  </div>
                </motion.div>

                {/* ── Overrides (full width) ── */}
                <motion.div variants={detailCascade} className="rounded-2xl border border-neutral-200/60 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider">
                      Node Overrides
                    </span>
                    {!isEditingOverrides && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={startEditingOverrides}
                      >
                        <Pencil className="h-3 w-3 mr-1" />
                        Edit
                      </Button>
                    )}
                  </div>

                  {isEditingOverrides && editOverrides !== null ? (
                    <div className="space-y-3">
                      <StrategyOverridesEditor
                        overrides={editOverrides}
                        onChange={setEditOverrides}
                        availableNodes={availableNodes}
                      />
                      <div className="flex gap-2 pt-2">
                        <Button
                          size="sm"
                          onClick={saveOverrides}
                          disabled={updateProfile.isPending}
                        >
                          {updateProfile.isPending ? "Saving..." : "Save Overrides"}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={cancelEditingOverrides}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : profileOverrides.length > 0 ? (
                    <motion.div
                      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
                      variants={staggerContainer(0.06)}
                      initial="hidden"
                      animate="visible"
                    >
                      {profileOverrides.map((o) => (
                        <OverrideCard key={o.nodeId} override={o} />
                      ))}
                    </motion.div>
                  ) : (
                    <div className="text-center py-8">
                      <Minus className="h-6 w-6 mx-auto mb-2 text-neutral-200" />
                      <p className="text-sm text-neutral-400">
                        No overrides defined.
                      </p>
                      <p className="text-xs text-neutral-300 mt-1">
                        Click &ldquo;Edit&rdquo; to add strategic variable changes.
                      </p>
                    </div>
                  )}
                </motion.div>

                {/* ── Narrative (full width, always editable, auto-save) ── */}
                <motion.div variants={detailCascade}>
                  <div className="flex items-center gap-2 mb-2 px-1">
                    <FileText className="h-4 w-4 text-neutral-400" />
                    <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider">
                      Strategic Narrative
                    </span>
                  </div>
                  <div className="rounded-2xl border border-neutral-200/60 bg-white overflow-hidden shadow-sm">
                    {localNarrative !== null ? (
                      <StrategyNarrativeEditor
                        value={localNarrative}
                        onChange={handleNarrativeChange}
                        projectId={project.id}
                        coverStyle={(project as any).coverStyle}
                        coverPrompt={(project as any).coverPrompt}
                      />
                    ) : (
                      <div className="text-center py-12">
                        <FileText className="h-6 w-6 mx-auto mb-2 text-neutral-200" />
                        <p className="text-sm text-neutral-400 italic">
                          Loading editor...
                        </p>
                      </div>
                    )}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Profile create/edit dialog */}
        <StrategyProfileDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          initialData={editingProfile ?? undefined}
          onSave={handleDialogSave}
          isPending={createProfile.isPending || updateProfile.isPending}
          aiCover={
            editingProfile && selectedId
              ? { strategyProfileId: selectedId, projectName: project.name }
              : undefined
          }
        />

        {/* Delete confirmation */}
        <ConfirmDialog
          open={deleteId !== null}
          title="Delete Strategy Profile"
          message="This will permanently delete this strategy profile and all its overrides. Simulations linked to this strategy will be preserved."
          confirmLabel="Delete"
          confirmClassName="bg-red-600 text-white hover:bg-red-700"
          isPending={deleteProfile.isPending}
          pendingLabel="Deleting..."
          onConfirm={() => deleteId && deleteProfile.mutate({ id: deleteId })}
          onCancel={() => setDeleteId(null)}
        />
      </div>
    </LayoutGroup>
  );
}
