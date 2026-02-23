"use client";

import { useState, useEffect, useMemo } from "react";
import { trpc } from "@/lib/trpc-client";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { X } from "lucide-react";

const LINE_COLORS = [
  "140,100,177",
  "54,162,235",
  "255,99,132",
  "75,192,192",
  "255,159,64",
  "153,102,255",
  "201,203,207",
];

const currentYear = new Date().getFullYear();

interface ProjectForEdit {
  id: number;
  name: string;
  yearFrom: number;
  yearTo: number;
  sceneryNames: unknown;
  defaultYear: number | null;
  lineColor: string | null;
  defaultGrowth: number | null;
  defaultGrowthPercentage: number | null;
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project?: ProjectForEdit | null;
  onSuccess?: () => void;
}

export function CreateProjectDialog({ open, onOpenChange, project, onSuccess }: Props) {
  const isEdit = !!project;
  const utils = trpc.useUtils();

  // Form state
  const [name, setName] = useState("");
  const [yearFrom, setYearFrom] = useState(currentYear);
  const [yearTo, setYearTo] = useState(currentYear + 5);
  const [defaultYear, setDefaultYear] = useState<number | null>(null);
  const [lineColor, setLineColor] = useState(LINE_COLORS[0]);
  const [growthEnabled, setGrowthEnabled] = useState(false);
  const [growthPercentage, setGrowthPercentage] = useState(0);
  const [sceneryNames, setSceneryNames] = useState<string[]>([]);
  const [sceneryCount, setSceneryCount] = useState(1);

  // Populate form in edit mode
  useEffect(() => {
    if (open && project) {
      setName(project.name);
      setYearFrom(project.yearFrom);
      setYearTo(project.yearTo);
      setDefaultYear(project.defaultYear);
      setLineColor(project.lineColor ?? LINE_COLORS[0]);
      setGrowthEnabled(!!project.defaultGrowth);
      setGrowthPercentage(project.defaultGrowthPercentage ?? 0);
      const names = (project.sceneryNames as string[]) ?? [];
      setSceneryNames(names);
      setSceneryCount(Math.max(names.length, 1));
    } else if (open && !project) {
      // Reset for create
      setName("");
      setYearFrom(currentYear);
      setYearTo(currentYear + 5);
      setDefaultYear(null);
      setLineColor(LINE_COLORS[0]);
      setGrowthEnabled(false);
      setGrowthPercentage(0);
      setSceneryNames([]);
      setSceneryCount(1);
    }
  }, [open, project]);

  // Year options
  const yearOptions = useMemo(() => {
    const opts: number[] = [];
    for (let y = 2000; y <= currentYear + 10; y++) opts.push(y);
    return opts;
  }, []);

  const yearToOptions = useMemo(() => {
    return yearOptions.filter((y) => y >= yearFrom);
  }, [yearOptions, yearFrom]);

  const defaultYearOptions = useMemo(() => {
    const opts: number[] = [];
    for (let y = yearFrom; y <= yearTo; y++) opts.push(y);
    return opts;
  }, [yearFrom, yearTo]);

  // When yearFrom changes, filter yearTo
  useEffect(() => {
    if (yearTo < yearFrom) setYearTo(yearFrom);
  }, [yearFrom, yearTo]);

  // Ensure sceneryNames array matches sceneryCount
  useEffect(() => {
    if (sceneryNames.length < sceneryCount) {
      const extended = [...sceneryNames];
      while (extended.length < sceneryCount) extended.push("");
      setSceneryNames(extended);
    } else if (sceneryNames.length > sceneryCount) {
      setSceneryNames(sceneryNames.slice(0, sceneryCount));
    }
  }, [sceneryCount, sceneryNames.length]);

  const updateSceneryName = (index: number, value: string) => {
    const updated = [...sceneryNames];
    updated[index] = value;
    setSceneryNames(updated);
  };

  const deleteScenery = (index: number) => {
    const updated = sceneryNames.filter((_, i) => i !== index);
    setSceneryNames(updated);
    setSceneryCount(Math.max(updated.length, 1));
  };

  const createProject = trpc.project.create.useMutation({
    onSuccess: () => {
      utils.project.list.invalidate();
      onOpenChange(false);
      onSuccess?.();
      toast.success("Project created");
    },
    onError: (err) => toast.error(err.message),
  });

  const updateProject = trpc.project.updateAll.useMutation({
    onSuccess: () => {
      utils.project.list.invalidate();
      onOpenChange(false);
      onSuccess?.();
      toast.success("Project updated");
    },
    onError: (err) => toast.error(err.message),
  });

  const handleSubmit = () => {
    if (!name.trim()) {
      toast.error("Project name is required");
      return;
    }
    if (yearFrom > yearTo) {
      toast.error("Year From must be less than or equal to Year To");
      return;
    }
    const validNames = sceneryNames.filter((n) => n.trim());
    if (validNames.length === 0) {
      toast.error("At least one scenario name is required");
      return;
    }
    if (growthEnabled && growthPercentage <= 0) {
      toast.error("Growth percentage must be greater than 0");
      return;
    }

    if (isEdit && project) {
      // Build sceneries_data mapping old to new
      const oldNames = (project.sceneryNames as string[]) ?? [];
      const sceneriesData = validNames.map((newName, i) => ({
        id: i < oldNames.length ? i : -1,
        name: newName,
      }));

      updateProject.mutate({
        id: project.id,
        name,
        yearFrom,
        yearTo,
        sceneries: validNames,
        sceneriesData,
        defaultYear,
        lineColor,
        defaultGrowth: growthEnabled ? 1 : null,
        defaultGrowthPercentage: growthEnabled ? growthPercentage : null,
      });
    } else {
      createProject.mutate({
        name,
        yearFrom,
        yearTo,
        sceneryNames: validNames,
        defaultYear: defaultYear ?? undefined,
        lineColor,
        defaultGrowth: growthEnabled ? 1 : null,
        defaultGrowthPercentage: growthEnabled ? growthPercentage : null,
      });
    }
  };

  const isPending = createProject.isPending || updateProject.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onClose={() => onOpenChange(false)} className="max-w-lg max-h-[90vh] overflow-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Project" : "Create Project"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Project name */}
          <div className="space-y-2">
            <Label>Project Name</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="My Financial Model"
            />
          </div>

          {/* Year range */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Year From</Label>
              <select
                value={yearFrom}
                onChange={(e) => setYearFrom(Number(e.target.value))}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
              >
                {yearOptions.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Year To</Label>
              <select
                value={yearTo}
                onChange={(e) => setYearTo(Number(e.target.value))}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
              >
                {yearToOptions.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Default year */}
          <div className="space-y-2">
            <Label>Default Year</Label>
            <select
              value={defaultYear ?? ""}
              onChange={(e) => setDefaultYear(e.target.value ? Number(e.target.value) : null)}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
            >
              <option value="">-- Select --</option>
              {defaultYearOptions.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>

          {/* Scenarios */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Scenarios</Label>
              <select
                value={sceneryCount}
                onChange={(e) => setSceneryCount(Number(e.target.value))}
                className="h-8 rounded-md border border-input bg-transparent px-2 text-xs"
              >
                {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              {sceneryNames.map((sName, i) => (
                <div key={i} className="flex gap-2">
                  <Input
                    value={sName}
                    onChange={(e) => updateSceneryName(i, e.target.value)}
                    placeholder={`Scenario ${i + 1}`}
                  />
                  {sceneryNames.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="shrink-0"
                      onClick={() => deleteScenery(i)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Color picker */}
          <div className="space-y-2">
            <Label>Line Color</Label>
            <div className="flex gap-2">
              {LINE_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  className={cn(
                    "w-7 h-7 rounded-full border-2 transition-transform",
                    lineColor === color
                      ? "border-foreground scale-110"
                      : "border-transparent hover:scale-105"
                  )}
                  style={{ backgroundColor: `rgb(${color})` }}
                  onClick={() => setLineColor(color)}
                />
              ))}
            </div>
          </div>

          {/* Growth */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="growth-toggle"
                checked={growthEnabled}
                onChange={(e) => setGrowthEnabled(e.target.checked)}
                className="rounded"
              />
              <Label htmlFor="growth-toggle" className="cursor-pointer">
                Default Growth
              </Label>
            </div>
            {growthEnabled && (
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  value={growthPercentage}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value) || 0;
                    setGrowthPercentage(Math.min(100, Math.max(0, val)));
                  }}
                  min={0}
                  max={100}
                  className="w-24"
                />
                <span className="text-sm text-muted-foreground">%</span>
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" onClick={handleSubmit} disabled={isPending}>
            {isPending
              ? isEdit ? "Saving..." : "Creating..."
              : isEdit ? "Save Changes" : "Create"
            }
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
