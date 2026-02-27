"use client";

import { useState, useCallback, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc-client";
import { CreateProjectDialog } from "@/components/project/create-project-dialog";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { SkeletonCard } from "@/components/ui/skeleton";
import {
  Plus,
  Trash2,
  Pencil,
  Hammer,
  Search,
  Play,
  Sparkles,
  Loader2,
  Calendar,
  Layers,
  Clock,
  FolderOpen,
  ArrowUpRight,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { EducationButton } from "@/components/education/education-button";
import { useWelcomeMessage } from "@/hooks/use-welcome-message";

const GRADIENTS = [
  "linear-gradient(135deg, #0d9488 0%, #2dd4bf 100%)",
  "linear-gradient(135deg, #14b8a6 0%, #5eead4 100%)",
  "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
  "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
  "linear-gradient(135deg, #0f766e 0%, #14b8a6 100%)",
  "linear-gradient(135deg, #115e59 0%, #0d9488 100%)",
  "linear-gradient(135deg, #134e4a 0%, #0f766e 100%)",
  "linear-gradient(135deg, #99f6e4 0%, #5eead4 100%)",
  "linear-gradient(135deg, #0d9488 0%, #06b6d4 100%)",
  "linear-gradient(135deg, #0c3483 0%, #14b8a6 100%)",
  "linear-gradient(135deg, #0f766e 0%, #2dd4bf 100%)",
  "linear-gradient(135deg, #115e59 0%, #5eead4 100%)",
];

function getGradient(projectId: string, lineColor: string | null): string {
  if (lineColor) {
    return `linear-gradient(135deg, rgb(${lineColor}), rgb(${lineColor}, 0.3), rgba(20, 184, 166, 0.2))`;
  }
  // Hash the string ID to get a stable index
  let hash = 0;
  for (let i = 0; i < projectId.length; i++) hash = (hash * 31 + projectId.charCodeAt(i)) | 0;
  return GRADIENTS[Math.abs(hash) % GRADIENTS.length];
}

function timeAgo(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString();
}

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

function getFirstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0];
}

export default function ProjectsPage() {
  const router = useRouter();
  const [showCreate, setShowCreate] = useState(false);
  const { data: me } = trpc.auth.me.useQuery();
  const [editProject, setEditProject] = useState<{
    id: string;
    name: string;
    yearFrom: number;
    yearTo: number;
    sceneryNames: unknown;
    defaultYear: number | null;
    lineColor: string | null;
    defaultGrowth: number | null;
    defaultGrowthPercentage: number | null;
    description?: string | null;
    coverPrompt?: string | null;
    coverStyle?: string | null;
    nodeColorVariable?: string | null;
    nodeColorMain?: string | null;
    nodeColorConstant?: string | null;
  } | null>(null);
  const [generatingCoverId, setGeneratingCoverId] = useState<string | null>(
    null
  );
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);

  const utils = trpc.useUtils();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: projects, isLoading } = trpc.project.list.useQuery() as {
    data: any[] | undefined;
    isLoading: boolean;
  };
  const deleteProject = trpc.project.delete.useMutation({
    onSuccess: () => {
      utils.project.list.invalidate();
      toast.success("Project deleted");
    },
  });

  const handleDelete = (e: React.MouseEvent, id: string, name: string) => {
    e.preventDefault();
    e.stopPropagation();
    setDeleteTarget({ id, name });
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleEdit = (e: React.MouseEvent, project: any) => {
    e.preventDefault();
    e.stopPropagation();
    setEditProject({
      id: project.id,
      name: project.name,
      yearFrom: project.yearFrom,
      yearTo: project.yearTo,
      sceneryNames: project.sceneryNames,
      defaultYear: project.defaultYear,
      lineColor: project.lineColor,
      defaultGrowth: project.defaultGrowth,
      defaultGrowthPercentage: project.defaultGrowthPercentage,
      description: project.description,
      coverPrompt: project.coverPrompt,
      coverStyle: project.coverStyle,
      nodeColorVariable: project.nodeColorVariable,
      nodeColorMain: project.nodeColorMain,
      nodeColorConstant: project.nodeColorConstant,
    });
  };

  const handleCardClick = (projectSlug: string) => {
    localStorage.setItem("ztris-current-project", projectSlug);
  };

  const navigateTo = (
    e: React.MouseEvent,
    projectSlug: string,
    route: string
  ) => {
    e.preventDefault();
    e.stopPropagation();
    localStorage.setItem("ztris-current-project", projectSlug);
    router.push(`/project/${projectSlug}/${route}`);
  };

  const generateCover = useCallback(
    async (
      e: React.MouseEvent,
      projectId: string,
      projectName: string
    ) => {
      e.preventDefault();
      e.stopPropagation();
      setGeneratingCoverId(projectId);
      try {
        const res = await fetch("/api/generate-cover", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ projectId, projectName }),
        });
        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || "Failed to generate cover");
        }
        toast.success("Cover image generated!");
        utils.project.list.invalidate();
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Failed to generate cover"
        );
      } finally {
        setGeneratingCoverId(null);
      }
    },
    [utils]
  );

  const projectCount = projects?.length ?? 0;
  const scenarioCount = projects?.reduce(
    (acc, p) => acc + ((p.sceneryNames as string[]) ?? []).length,
    0
  ) ?? 0;

  const welcomeContext = useMemo(() => {
    if (!me || !projects) return null;
    const lastUpdate = projects.length
      ? timeAgo(new Date(projects.reduce((latest, p) =>
          new Date(p.updatedAt) > new Date(latest.updatedAt) ? p : latest
        ).updatedAt))
      : undefined;
    return {
      firstName: getFirstName(me.name),
      projectCount,
      scenarioCount,
      createdAt: new Date(me.createdAt).toLocaleDateString(),
      lastUpdateAgo: lastUpdate,
    };
  }, [me, projects, projectCount, scenarioCount]);

  const { message: welcomeMessage, isReady: welcomeReady } = useWelcomeMessage(welcomeContext);

  return (
    <div className="p-8 lg:p-10 xl:p-12">
      {/* ── Hero greeting ── */}
      <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between mb-10">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-neutral-900 lg:text-5xl">
            {getGreeting()}
            {me && (
              <>
                ,{" "}
                <span className="font-handwriting">{getFirstName(me.name)}</span>
              </>
            )}
            !
          </h1>
          <p className="mt-2 text-base text-neutral-400 lg:text-lg">
            Let&apos;s build something great today.
          </p>
        </div>

        <div className="flex items-center gap-8">
          <EducationButton pageSlug="projects" />
          {/* Stats — large, like the reference */}
          {projectCount > 0 && (
            <div className="hidden md:flex items-center gap-10">
              <div>
                <p className="text-sm font-medium text-neutral-400">
                  Models
                </p>
                <p className="text-4xl font-bold text-neutral-900 leading-none mt-0.5">
                  {projectCount}
                  <ArrowUpRight className="inline h-5 w-5 ml-1 text-neutral-400" />
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-neutral-400">
                  Scenarios
                </p>
                <p className="text-4xl font-bold text-neutral-900 leading-none mt-0.5">
                  {scenarioCount}
                  <ArrowUpRight className="inline h-5 w-5 ml-1 text-neutral-400" />
                </p>
              </div>
            </div>
          )}

          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2.5 rounded-full bg-neutral-900 px-7 py-3.5 text-sm font-semibold text-white shadow-md hover:bg-neutral-800 active:scale-[0.97] transition-all"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            New Project
          </button>
        </div>
      </div>

      {/* ── Loading skeleton ── */}
      {isLoading && (
        <div className="grid gap-7 sm:grid-cols-1 md:grid-cols-2 2xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      )}

      {/* ── Empty state ── */}
      {projects && projects.length === 0 && (
        <div className="flex flex-col items-center justify-center py-32">
          <div className="w-20 h-20 rounded-3xl bg-neutral-100 flex items-center justify-center mb-6">
            <FolderOpen className="h-10 w-10 text-neutral-300" />
          </div>
          <h3 className="text-xl font-semibold text-neutral-700 mb-2">
            No projects yet
          </h3>
          <p className="text-base text-neutral-400 mb-8 max-w-sm text-center">
            Create your first financial model to start running simulations
          </p>
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2.5 rounded-full bg-neutral-900 px-7 py-3.5 text-sm font-semibold text-white shadow-md hover:bg-neutral-800 transition-colors"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            Create your first project
          </button>
        </div>
      )}

      {/* ── Project grid ── */}
      <div className="grid gap-7 sm:grid-cols-1 md:grid-cols-2 2xl:grid-cols-3">
        {projects?.map((project) => {
          const sceneryNames = (project.sceneryNames as string[]) ?? [];
          const isGenerating = generatingCoverId === project.id;
          const hasCover = !!project.thumb;

          return (
            <div
              key={project.id}
              className="group relative cursor-pointer overflow-hidden rounded-3xl transition-all duration-300 hover:shadow-2xl hover:shadow-black/15 hover:-translate-y-1"
            >
              <Link
                href={`/project/${project.slug}/build`}
                onClick={() => handleCardClick(project.slug)}
                className="block"
              >
                {/* Full-bleed cover with overlaid info */}
                <div className="relative aspect-[4/3] overflow-hidden">
                  {hasCover ? (
                    <img
                      src={project.thumb!}
                      alt={project.name}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div
                      className="h-full w-full transition-transform duration-700 group-hover:scale-105"
                      style={{
                        background: getGradient(
                          project.id,
                          project.lineColor
                        ),
                      }}
                    />
                  )}

                  {/* Bottom gradient overlay */}
                  <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/70 via-black/30 to-transparent pointer-events-none" />

                  {/* Info overlaid at bottom */}
                  <div className="absolute inset-x-0 bottom-0 z-10 px-5 pb-5 pt-8">
                    <div className="flex items-center gap-2.5">
                      {project.lineColor && (
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0 ring-2 ring-white/20"
                          style={{
                            backgroundColor: `rgb(${project.lineColor})`,
                          }}
                        />
                      )}
                      <h3 className="font-semibold text-lg text-white truncate drop-shadow-sm">
                        {project.name}
                      </h3>
                    </div>
                    <div className="mt-2 flex items-center gap-4 text-xs text-white/60">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" />
                        {project.yearFrom}&ndash;{project.yearTo}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Layers className="h-3.5 w-3.5" />
                        {sceneryNames.length} scenarios
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5" />
                        {timeAgo(new Date(project.updatedAt))}
                      </span>
                    </div>
                  </div>

                  {/* AI cover button */}
                  <button
                    onClick={(e) =>
                      generateCover(e, project.id, project.name)
                    }
                    disabled={isGenerating}
                    className={cn(
                      "absolute top-3 right-3 z-20 flex items-center gap-1.5",
                      "rounded-xl px-3 py-2 text-xs font-medium",
                      "bg-white/90 text-neutral-600 backdrop-blur-xl",
                      "border border-white/30",
                      "opacity-0 group-hover:opacity-100 transition-all duration-200",
                      "hover:bg-white hover:text-neutral-800",
                      "shadow-sm",
                      "disabled:opacity-80 disabled:cursor-wait"
                    )}
                  >
                    {isGenerating ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )}
                    {isGenerating
                      ? "Generating..."
                      : hasCover
                        ? "Regenerate"
                        : "AI Cover"}
                  </button>
                </div>
              </Link>

              {/* Hover action bar */}
              <div
                className={cn(
                  "absolute bottom-0 inset-x-0 z-20 px-4 pb-4",
                  "opacity-0 group-hover:opacity-100",
                  "translate-y-2 group-hover:translate-y-0",
                  "transition-all duration-200"
                )}
              >
                <div className="flex items-center justify-between rounded-2xl bg-black/70 backdrop-blur-xl px-3 py-2 shadow-xl border border-white/10">
                  <div className="flex gap-0.5">
                    <button
                      onClick={(e) => navigateTo(e, project.slug, "build")}
                      className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-white/70 hover:text-white hover:bg-white/10 transition-colors"
                    >
                      <Hammer className="h-3.5 w-3.5" />
                      Build
                    </button>
                    <button
                      onClick={(e) => navigateTo(e, project.slug, "inspect")}
                      className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-white/70 hover:text-white hover:bg-white/10 transition-colors"
                    >
                      <Search className="h-3.5 w-3.5" />
                      Inspect
                    </button>
                    <button
                      onClick={(e) => navigateTo(e, project.slug, "simulate")}
                      className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-white/70 hover:text-white hover:bg-white/10 transition-colors"
                    >
                      <Play className="h-3.5 w-3.5" />
                      Sim
                    </button>
                  </div>
                  <div className="flex gap-0.5">
                    <button
                      onClick={(e) => handleEdit(e, project)}
                      className="flex items-center justify-center h-8 w-8 rounded-xl text-white/60 hover:text-white hover:bg-white/10 transition-colors"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={(e) =>
                        handleDelete(e, project.id, project.name)
                      }
                      className="flex items-center justify-center h-8 w-8 rounded-xl text-white/60 hover:text-red-400 hover:bg-white/10 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <CreateProjectDialog open={showCreate} onOpenChange={setShowCreate} />

      {editProject && (
        <CreateProjectDialog
          open={true}
          onOpenChange={(open) => {
            if (!open) setEditProject(null);
          }}
          project={editProject}
        />
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete project"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? All nodes, scenarios, and simulations will be permanently removed. This cannot be undone.`}
        confirmLabel="Delete"
        confirmClassName="bg-red-600 text-white hover:bg-red-700"
        isPending={deleteProject.isPending}
        pendingLabel="Deleting..."
        onConfirm={() => {
          if (deleteTarget) {
            deleteProject.mutate({ id: deleteTarget.id }, {
              onSuccess: () => setDeleteTarget(null),
            });
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
