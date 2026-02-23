"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc-client";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CreateProjectDialog } from "@/components/project/create-project-dialog";
import { cn } from "@/lib/utils";
import { Plus, Trash2, Pencil, Hammer, Search, Play } from "lucide-react";
import { toast } from "sonner";

const STORAGE_KEY = "ztris-current-project";

export default function ProjectsPage() {
  const router = useRouter();
  const [showCreate, setShowCreate] = useState(false);
  const [editProject, setEditProject] = useState<{
    id: number;
    name: string;
    yearFrom: number;
    yearTo: number;
    sceneryNames: unknown;
    defaultYear: number | null;
    lineColor: string | null;
    defaultGrowth: number | null;
    defaultGrowthPercentage: number | null;
  } | null>(null);

  const utils = trpc.useUtils();
  const { data: projects, isLoading } = trpc.project.list.useQuery();
  const deleteProject = trpc.project.delete.useMutation({
    onSuccess: () => {
      utils.project.list.invalidate();
      toast.success("Project deleted");
    },
  });

  const handleDelete = (e: React.MouseEvent, id: number, name: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm(`Delete project "${name}"? This cannot be undone.`)) {
      deleteProject.mutate({ id });
    }
  };

  const handleEdit = (e: React.MouseEvent, project: NonNullable<typeof projects>[0]) => {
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
    });
  };

  const handleCardClick = (projectId: number) => {
    localStorage.setItem(STORAGE_KEY, String(projectId));
  };

  const navigateTo = (e: React.MouseEvent, projectId: number, route: string) => {
    e.preventDefault();
    e.stopPropagation();
    localStorage.setItem(STORAGE_KEY, String(projectId));
    router.push(`/project/${projectId}/${route}`);
  };

  return (
    <div>
      <Header title="Projects">
        <Button onClick={() => setShowCreate(true)}>
          <Plus className="h-4 w-4" />
          New Project
        </Button>
      </Header>

      <div className="p-6">
        {isLoading && (
          <div className="text-center text-muted-foreground py-12">Loading...</div>
        )}

        {projects && projects.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">No projects yet</p>
            <Button onClick={() => setShowCreate(true)}>
              <Plus className="h-4 w-4" />
              Create your first project
            </Button>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {projects?.map((project) => {
            const sceneryNames = (project.sceneryNames as string[]) ?? [];
            const colorRgb = project.lineColor;

            return (
              <Card
                key={project.id}
                className="group relative hover:shadow-md transition-shadow cursor-pointer"
              >
                <Link
                  href={`/project/${project.id}/build`}
                  onClick={() => handleCardClick(project.id)}
                >
                  {/* Thumbnail or gradient */}
                  <div
                    className="h-24 rounded-t-lg"
                    style={
                      project.thumb
                        ? { backgroundImage: `url(${project.thumb})`, backgroundSize: "cover", backgroundPosition: "center" }
                        : {
                            background: colorRgb
                              ? `linear-gradient(135deg, rgb(${colorRgb}), rgb(${colorRgb}, 0.4))`
                              : "linear-gradient(135deg, #3b82f6, #8b5cf6)",
                          }
                    }
                  />

                  <CardHeader className="pb-1 pt-3">
                    <div className="flex items-center gap-2">
                      {colorRgb && (
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: `rgb(${colorRgb})` }}
                        />
                      )}
                      <CardTitle className="text-base truncate">{project.name}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="pb-3">
                    <div className="text-sm text-muted-foreground space-y-0.5">
                      <p>
                        {project.yearFrom} - {project.yearTo} · {sceneryNames.length} scenario{sceneryNames.length !== 1 ? "s" : ""}
                      </p>
                      <p className="text-xs">
                        Updated: {new Date(project.updatedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </CardContent>
                </Link>

                {/* Hover overlay actions */}
                <div className="absolute inset-x-0 bottom-0 opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-t from-background/90 to-transparent pt-8 pb-3 px-3 rounded-b-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex gap-1">
                      <Button
                        variant="secondary"
                        size="sm"
                        className="h-7 text-xs"
                        onClick={(e) => navigateTo(e, project.id, "build")}
                      >
                        <Hammer className="h-3 w-3 mr-1" />
                        Build
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        className="h-7 text-xs"
                        onClick={(e) => navigateTo(e, project.id, "inspect")}
                      >
                        <Search className="h-3 w-3 mr-1" />
                        Inspect
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        className="h-7 text-xs"
                        onClick={(e) => navigateTo(e, project.id, "simulate")}
                      >
                        <Play className="h-3 w-3 mr-1" />
                        Sim
                      </Button>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={(e) => handleEdit(e, project)}
                      >
                        <Pencil className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={(e) => handleDelete(e, project.id, project.name)}
                      >
                        <Trash2 className="h-3 w-3 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      <CreateProjectDialog
        open={showCreate}
        onOpenChange={setShowCreate}
      />

      {editProject && (
        <CreateProjectDialog
          open={true}
          onOpenChange={(open) => { if (!open) setEditProject(null); }}
          project={editProject}
        />
      )}
    </div>
  );
}
