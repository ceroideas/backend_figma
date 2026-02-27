"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { trpc } from "@/lib/trpc-client";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { X, Plus, Check, Pencil } from "lucide-react";

/* ── Constants ── */

const LINE_COLORS = [
  "20,184,166",
  "13,148,136",
  "15,118,110",
  "54,162,235",
  "75,192,192",
  "17,94,89",
  "201,203,207",
];

const currentYear = new Date().getFullYear();
const YEAR_MIN = 2000;
const YEAR_MAX = currentYear + 10;

const COVER_STYLES: {
  key: string;
  label: string;
  desc: string;
  prompt: string;
}[] = [
  {
    key: "minimal",
    label: "Minimal",
    desc: "Clean geometry, soft gradients",
    prompt:
      "Clean, minimal, modern design. Abstract geometric shapes, smooth gradients, soft depth-of-field. Premium feel like Apple or Linear.",
  },
  {
    key: "neon",
    label: "Neon Noir",
    desc: "Dark with neon accents",
    prompt:
      "Dark moody background with neon teal and cyan accents. Cyberpunk-inspired, glowing edges, data streams, dark glass surfaces.",
  },
  {
    key: "organic",
    label: "Organic",
    desc: "Nature-inspired flowing forms",
    prompt:
      "Organic flowing shapes, botanical elements, watercolor washes, natural textures. Earthy tones with teal accents. Calm and sophisticated.",
  },
  {
    key: "blueprint",
    label: "Blueprint",
    desc: "Technical & architectural",
    prompt:
      "Technical blueprint aesthetic on dark blue background. Grid lines, architectural drawings, schematic diagrams, engineering precision. White and teal linework.",
  },
  {
    key: "gradient",
    label: "Gradient Mesh",
    desc: "Bold color blends",
    prompt:
      "Vibrant gradient mesh with teal, emerald, and sapphire blending. Smooth organic color transitions, 3D blob shapes, glassmorphism elements.",
  },
  {
    key: "custom",
    label: "Custom",
    desc: "Write your own style",
    prompt: "",
  },
];

const COLOR_PALETTE = [
  "#14b8a6", "#0d9488", "#0f766e", "#115e59", "#134e4a",
  "#3b82f6", "#2563eb", "#1d4ed8",
  "#ef4444", "#dc2626",
  "#f59e0b", "#d97706",
  "#8b5cf6", "#7c3aed",
  "#ec4899", "#db2777",
  "#06b6d4", "#0891b2",
  "#10b981", "#059669",
  "#737373", "#525252", "#262626",
];

/* ── Hex / RGB helpers ── */

function hexToRgbCsv(hex: string): string {
  const h = hex.replace("#", "");
  const r = parseInt(h.substring(0, 2), 16);
  const g = parseInt(h.substring(2, 4), 16);
  const b = parseInt(h.substring(4, 6), 16);
  return `${r},${g},${b}`;
}

function rgbCsvToHex(csv: string): string {
  const parts = csv.split(",").map((s) => parseInt(s.trim(), 10));
  if (parts.length < 3 || parts.some(isNaN)) return "#000000";
  return "#" + parts.slice(0, 3).map((n) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, "0")).join("");
}

function isValidHex(s: string): boolean {
  return /^#?[0-9a-fA-F]{6}$/.test(s);
}

/* ── Style Card Visual Previews (CSS art) ── */

function StylePreview({ styleKey }: { styleKey: string }) {
  switch (styleKey) {
    case "minimal":
      return (
        <div className="relative h-full w-full bg-gradient-to-br from-neutral-50 via-neutral-100 to-neutral-50 overflow-hidden">
          {/* Floating geometric shapes */}
          <div className="absolute top-3 left-4 w-10 h-10 rounded-xl bg-gradient-to-br from-neutral-200/80 to-neutral-300/40 rotate-12" />
          <div className="absolute bottom-4 right-3 w-14 h-8 rounded-lg bg-gradient-to-br from-neutral-200/60 to-transparent -rotate-6" />
          <div className="absolute top-6 right-6 w-6 h-6 rounded-full bg-gradient-to-br from-teal-200/40 to-teal-100/20" />
          <div className="absolute bottom-3 left-6 w-8 h-2 rounded-full bg-neutral-200/60" />
        </div>
      );
    case "neon":
      return (
        <div className="relative h-full w-full bg-[#0a0e1a] overflow-hidden">
          {/* Neon glow lines */}
          <div className="absolute top-4 left-3 right-6 h-[1px] bg-gradient-to-r from-teal-400/80 via-cyan-400/60 to-transparent shadow-[0_0_8px_rgba(20,184,166,0.6)]" />
          <div className="absolute top-8 left-8 right-3 h-[1px] bg-gradient-to-r from-transparent via-cyan-300/40 to-teal-400/60 shadow-[0_0_6px_rgba(6,182,212,0.4)]" />
          <div className="absolute bottom-5 left-4 w-3 h-3 rounded-sm bg-teal-400/20 border border-teal-400/50 shadow-[0_0_10px_rgba(20,184,166,0.4)]" />
          <div className="absolute bottom-4 left-10 w-12 h-[1px] bg-teal-400/40" />
          <div className="absolute top-5 right-4 w-2 h-2 rounded-full bg-cyan-400/60 shadow-[0_0_8px_rgba(34,211,238,0.5)]" />
          <div className="absolute bottom-6 right-5 w-8 h-4 rounded border border-teal-500/30 bg-teal-500/5" />
        </div>
      );
    case "organic":
      return (
        <div className="relative h-full w-full bg-gradient-to-br from-[#f5f0e8] via-[#e8e0d0] to-[#dfe8e0] overflow-hidden">
          {/* Organic blobs */}
          <div className="absolute -top-2 -left-2 w-14 h-14 rounded-full bg-gradient-to-br from-teal-300/30 to-emerald-200/20 blur-[1px]" />
          <div className="absolute bottom-1 right-2 w-10 h-10 rounded-full bg-gradient-to-br from-amber-200/30 to-orange-100/10 blur-[1px]" />
          <div className="absolute top-4 right-4 w-6 h-8 rounded-full bg-teal-200/25 rotate-45" />
          <div className="absolute bottom-5 left-5 w-8 h-3 rounded-full bg-emerald-200/30 -rotate-12" />
          {/* Subtle leaf-like shape */}
          <div className="absolute top-8 left-8 w-4 h-6 rounded-[50%] bg-gradient-to-b from-teal-300/20 to-transparent rotate-[30deg]" />
        </div>
      );
    case "blueprint":
      return (
        <div className="relative h-full w-full bg-[#162d50] overflow-hidden">
          {/* Grid */}
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: "linear-gradient(rgba(255,255,255,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.15) 1px, transparent 1px)",
              backgroundSize: "10px 10px",
            }}
          />
          {/* Schematic lines */}
          <div className="absolute top-3 left-3 w-12 h-6 border border-teal-300/40 rounded-sm" />
          <div className="absolute top-5 left-[60px] w-6 h-[1px] bg-teal-300/50" />
          <div className="absolute top-3 right-4 w-4 h-4 rounded-full border border-white/25" />
          <div className="absolute bottom-4 left-5 right-5 h-[1px] bg-white/15" />
          <div className="absolute bottom-3 right-4 w-2 h-2 bg-teal-400/40" />
          <div className="absolute bottom-5 left-4 text-[6px] font-mono text-white/20 tracking-wider">A-01</div>
        </div>
      );
    case "gradient":
      return (
        <div className="relative h-full w-full overflow-hidden">
          {/* Mesh gradient via overlapping blobs */}
          <div className="absolute inset-0 bg-gradient-to-br from-teal-400 via-emerald-400 to-blue-500" />
          <div className="absolute -top-4 -right-4 w-16 h-16 rounded-full bg-blue-400/60 blur-md" />
          <div className="absolute -bottom-3 -left-3 w-14 h-14 rounded-full bg-teal-300/70 blur-md" />
          <div className="absolute top-4 left-6 w-8 h-8 rounded-full bg-emerald-300/50 blur-sm" />
          {/* Glassmorphism card hint */}
          <div className="absolute bottom-2 right-2 w-10 h-6 rounded-lg bg-white/15 backdrop-blur-sm border border-white/20" />
        </div>
      );
    case "custom":
      return (
        <div className="relative h-full w-full bg-gradient-to-br from-neutral-100 to-neutral-200 overflow-hidden flex items-center justify-center">
          <Pencil className="h-5 w-5 text-neutral-300" />
        </div>
      );
    default:
      return <div className="h-full w-full bg-neutral-100" />;
  }
}

/* ── Color Picker Popover ── */

/**
 * Unified color picker. Accepts and emits hex values by default.
 * Set `format="rgb-csv"` to store/emit the legacy "r,g,b" format
 * (the picker internally converts to hex for display).
 */
function ColorPickerPopover({
  value,
  onChange,
  label,
  format = "hex",
}: {
  value: string;
  onChange: (color: string) => void;
  label: string;
  format?: "hex" | "rgb-csv";
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [hexInput, setHexInput] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  // Convert to hex for display
  const displayHex = format === "rgb-csv" ? rgbCsvToHex(value) : value;

  useEffect(() => {
    if (isOpen) setHexInput(displayHex);
  }, [isOpen, displayHex]);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [isOpen]);

  const emitColor = (hex: string) => {
    if (format === "rgb-csv") {
      onChange(hexToRgbCsv(hex));
    } else {
      onChange(hex);
    }
  };

  const handleHexSubmit = () => {
    const normalized = hexInput.startsWith("#") ? hexInput : `#${hexInput}`;
    if (isValidHex(normalized)) {
      emitColor(normalized.toLowerCase());
      setIsOpen(false);
    }
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 rounded-lg border border-neutral-200 px-3 py-2 text-xs font-medium text-neutral-600 hover:border-neutral-300 transition-colors"
      >
        <span
          className="w-4 h-4 rounded-full border border-neutral-200"
          style={{ backgroundColor: displayHex }}
        />
        {label}
      </button>
      {isOpen && (
        <div className="absolute z-50 top-full mt-1 left-0 bg-white rounded-xl border border-neutral-200 shadow-lg p-2.5 w-[200px]">
          {/* Palette grid */}
          <div className="grid grid-cols-5 gap-1 mb-2">
            {COLOR_PALETTE.map((color) => (
              <button
                key={color}
                type="button"
                className={cn(
                  "w-7 h-7 rounded-full border-2 transition-all flex items-center justify-center",
                  displayHex === color
                    ? "border-neutral-900 scale-110"
                    : "border-transparent hover:scale-105"
                )}
                style={{ backgroundColor: color }}
                onClick={() => {
                  emitColor(color);
                  setIsOpen(false);
                }}
              >
                {displayHex === color && <Check className="h-3 w-3 text-white drop-shadow-sm" />}
              </button>
            ))}
          </div>
          {/* Hex input */}
          <div className="flex gap-1 border-t border-neutral-100 pt-2">
            <div className="relative flex-1">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-neutral-400 font-mono">#</span>
              <input
                type="text"
                value={hexInput.replace("#", "")}
                onChange={(e) => {
                  const raw = e.target.value.replace(/[^0-9a-fA-F]/g, "").slice(0, 6);
                  setHexInput(`#${raw}`);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleHexSubmit();
                }}
                placeholder="14b8a6"
                maxLength={6}
                className="w-full pl-5 pr-2 py-1 text-xs font-mono border border-neutral-200 rounded-lg focus:outline-none focus:border-teal-500 bg-white text-neutral-700"
              />
            </div>
            <button
              type="button"
              onClick={handleHexSubmit}
              disabled={!isValidHex(hexInput)}
              className="px-2 py-1 text-[10px] font-semibold rounded-lg bg-neutral-900 text-white disabled:opacity-30 disabled:cursor-not-allowed hover:bg-neutral-800 transition-colors"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Year Range Slider ── */

function YearRangeSlider({
  yearFrom,
  yearTo,
  defaultYear,
  onYearFromChange,
  onYearToChange,
  onDefaultYearChange,
}: {
  yearFrom: number;
  yearTo: number;
  defaultYear: number;
  onYearFromChange: (y: number) => void;
  onYearToChange: (y: number) => void;
  onDefaultYearChange: (y: number) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);

  const yearRange = YEAR_MAX - YEAR_MIN;
  const fromPct = ((yearFrom - YEAR_MIN) / yearRange) * 100;
  const toPct = ((yearTo - YEAR_MIN) / yearRange) * 100;

  const yearsInRange: number[] = [];
  for (let y = yearFrom; y <= yearTo; y++) yearsInRange.push(y);

  const handleFromChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    if (val <= yearTo) onYearFromChange(val);
  }, [yearTo, onYearFromChange]);

  const handleToChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    if (val >= yearFrom) onYearToChange(val);
  }, [yearFrom, onYearToChange]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label>Year Range</Label>
        <span className="text-xs text-neutral-400">
          {yearFrom} &ndash; {yearTo} ({yearTo - yearFrom + 1} years)
        </span>
      </div>

      {/* Dual-thumb slider */}
      <div className="relative h-8 select-none">
        <div ref={trackRef} className="absolute top-3 left-0 right-0 h-1.5 rounded-full bg-neutral-100" />
        <div
          className="absolute top-3 h-1.5 rounded-full bg-teal-500"
          style={{ left: `${fromPct}%`, width: `${toPct - fromPct}%` }}
        />
        <input
          type="range"
          min={YEAR_MIN}
          max={YEAR_MAX}
          value={yearFrom}
          onChange={handleFromChange}
          className="absolute top-0 left-0 right-0 h-8 appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-teal-600 [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:relative [&::-webkit-slider-thumb]:z-30"
        />
        <input
          type="range"
          min={YEAR_MIN}
          max={YEAR_MAX}
          value={yearTo}
          onChange={handleToChange}
          className="absolute top-0 left-0 right-0 h-8 appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-teal-600 [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:relative [&::-webkit-slider-thumb]:z-20"
        />
        <div className="absolute -bottom-4 left-0 text-[10px] text-neutral-400">{YEAR_MIN}</div>
        <div className="absolute -bottom-4 right-0 text-[10px] text-neutral-400">{YEAR_MAX}</div>
      </div>

      {/* Default year selector */}
      <div className="pt-4">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs font-medium text-neutral-500">Default Year</span>
          <span className="text-xs font-semibold text-teal-600">{defaultYear}</span>
        </div>
        <div className="flex flex-wrap gap-1">
          {yearsInRange.map((y) => (
            <button
              key={y}
              type="button"
              className={cn(
                "px-2 py-0.5 rounded text-[11px] font-medium transition-all",
                y === defaultYear
                  ? "bg-teal-600 text-white shadow-sm"
                  : "bg-neutral-50 text-neutral-500 hover:bg-neutral-100"
              )}
              onClick={() => onDefaultYearChange(y)}
            >
              {y}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── Main Dialog ── */

export interface ProjectForEdit {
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
  const [description, setDescription] = useState("");
  const [yearFrom, setYearFrom] = useState(currentYear);
  const [yearTo, setYearTo] = useState(currentYear + 5);
  const [defaultYear, setDefaultYear] = useState(currentYear);
  const [lineColor, setLineColor] = useState(LINE_COLORS[0]);
  const [growthPercentage, setGrowthPercentage] = useState(0);
  const [sceneryNames, setSceneryNames] = useState<string[]>([""]);

  // Cover prompt
  const [coverConcept, setCoverConcept] = useState("");
  const [coverStyle, setCoverStyle] = useState("minimal");
  const [customStyleText, setCustomStyleText] = useState("");

  // Node colors
  const [nodeColorVariable, setNodeColorVariable] = useState("#3b82f6");
  const [nodeColorMain, setNodeColorMain] = useState("#14b8a6");
  const [nodeColorConstant, setNodeColorConstant] = useState("#f59e0b");

  // Populate form in edit mode
  useEffect(() => {
    if (open && project) {
      setName(project.name);
      setDescription(project.description ?? "");
      setYearFrom(project.yearFrom);
      setYearTo(project.yearTo);
      setDefaultYear(project.defaultYear ?? project.yearFrom);
      setLineColor(project.lineColor ?? LINE_COLORS[0]);
      setGrowthPercentage(project.defaultGrowthPercentage ?? 0);
      const names = (project.sceneryNames as string[]) ?? [];
      setSceneryNames(names.length > 0 ? names : [""]);
      setCoverConcept(project.coverPrompt ?? "");
      setCoverStyle(project.coverStyle ?? "minimal");
      setCustomStyleText("");
      setNodeColorVariable(project.nodeColorVariable ?? "#3b82f6");
      setNodeColorMain(project.nodeColorMain ?? "#14b8a6");
      setNodeColorConstant(project.nodeColorConstant ?? "#f59e0b");
    } else if (open && !project) {
      setName("");
      setDescription("");
      setYearFrom(currentYear);
      setYearTo(currentYear + 5);
      setDefaultYear(currentYear);
      setLineColor(LINE_COLORS[0]);
      setGrowthPercentage(0);
      setSceneryNames([""]);
      setCoverConcept("");
      setCoverStyle("minimal");
      setCustomStyleText("");
      setNodeColorVariable("#3b82f6");
      setNodeColorMain("#14b8a6");
      setNodeColorConstant("#f59e0b");
    }
  }, [open, project]);

  const updateSceneryName = (index: number, value: string) => {
    const updated = [...sceneryNames];
    updated[index] = value;
    setSceneryNames(updated);
  };

  const deleteScenery = (index: number) => {
    if (sceneryNames.length <= 1) return;
    setSceneryNames(sceneryNames.filter((_, i) => i !== index));
  };

  const addScenery = () => {
    setSceneryNames([...sceneryNames, ""]);
  };

  const handleYearFromChange = useCallback((y: number) => {
    setYearFrom(y);
    setYearTo((prev) => Math.max(prev, y));
    setDefaultYear((prev) => Math.max(Math.min(prev, yearTo), y));
  }, [yearTo]);

  const handleYearToChange = useCallback((y: number) => {
    setYearTo(y);
    setDefaultYear((prev) => Math.min(Math.max(prev, yearFrom), y));
  }, [yearFrom]);

  const handleDefaultYearChange = useCallback((y: number) => {
    setDefaultYear(y);
  }, []);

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

    const coverPromptValue = coverConcept.trim() || null;
    const coverStyleValue = coverStyle === "custom" ? (customStyleText.trim() || "custom") : coverStyle;

    const shared = {
      name,
      yearFrom,
      yearTo,
      defaultYear,
      lineColor,
      defaultGrowth: growthPercentage > 0 ? 1 : null,
      defaultGrowthPercentage: growthPercentage > 0 ? growthPercentage : null,
      description: description.trim() || null,
      coverPrompt: coverPromptValue,
      coverStyle: coverStyleValue,
      nodeColorVariable,
      nodeColorMain,
      nodeColorConstant,
    };

    if (isEdit && project) {
      const sceneriesData = validNames.map((newName) => ({
        name: newName,
      }));

      updateProject.mutate({
        id: project.id,
        ...shared,
        sceneries: validNames,
        sceneriesData,
      });
    } else {
      createProject.mutate({
        ...shared,
        sceneryNames: validNames,
      });
    }
  };

  const isPending = createProject.isPending || updateProject.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        onClose={() => onOpenChange(false)}
        className="!max-w-[calc(100vw-2rem)] md:!max-w-3xl lg:!max-w-4xl max-h-[90vh] overflow-auto"
      >
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Project" : "Create Project"}</DialogTitle>
        </DialogHeader>

        {/* ── Two-column layout on desktop ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5 mt-1">
          {/* ═══════════ LEFT COLUMN — Model Configuration ═══════════ */}
          <div className="space-y-5">
            {/* Project Name */}
            <div className="space-y-2">
              <Label>Project Name</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="My Financial Model"
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label>Description</Label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief description of this financial model..."
                rows={2}
                className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-sm bg-white text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 resize-none"
              />
            </div>

            {/* Year Range Slider */}
            <YearRangeSlider
              yearFrom={yearFrom}
              yearTo={yearTo}
              defaultYear={defaultYear}
              onYearFromChange={handleYearFromChange}
              onYearToChange={handleYearToChange}
              onDefaultYearChange={handleDefaultYearChange}
            />

            {/* Scenarios */}
            <div className="space-y-2">
              <Label>Scenarios</Label>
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
              <button
                type="button"
                onClick={addScenery}
                className="flex items-center gap-1.5 text-xs font-medium text-teal-600 hover:text-teal-700 transition-colors mt-1"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Scenario
              </button>
            </div>

            {/* Growth */}
            <div className="space-y-2">
              <Label>Default Growth</Label>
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
                  step={0.1}
                  className="w-24"
                />
                <span className="text-sm text-neutral-500">%</span>
                {growthPercentage === 0 && (
                  <span className="text-xs text-neutral-400">(disabled)</span>
                )}
              </div>
            </div>
          </div>

          {/* ═══════════ RIGHT COLUMN — Visual & Cover ═══════════ */}
          <div className="space-y-5">
            {/* Cover Image */}
            <div className="space-y-3">
              <Label>Cover Image</Label>

              {/* Concept */}
              <div className="space-y-1.5">
                <span className="text-xs font-medium text-neutral-500">Concept</span>
                <textarea
                  value={coverConcept}
                  onChange={(e) => setCoverConcept(e.target.value)}
                  placeholder="A futuristic cityscape with financial data overlays..."
                  rows={2}
                  className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-sm bg-white text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 resize-none"
                />
              </div>

              {/* Style presets — rich visual cards */}
              <div className="space-y-1.5">
                <span className="text-xs font-medium text-neutral-500">Style</span>
                <div className="grid grid-cols-3 gap-2">
                  {COVER_STYLES.map((style) => (
                    <button
                      key={style.key}
                      type="button"
                      className={cn(
                        "group/card relative rounded-xl border-2 overflow-hidden text-left transition-all",
                        coverStyle === style.key
                          ? "border-teal-500 shadow-md shadow-teal-500/10"
                          : "border-neutral-200 hover:border-neutral-300 hover:shadow-sm"
                      )}
                      onClick={() => setCoverStyle(style.key)}
                    >
                      {/* Visual preview */}
                      <div className="h-16 w-full relative">
                        <StylePreview styleKey={style.key} />
                        {/* Selected indicator */}
                        {coverStyle === style.key && (
                          <div className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-teal-500 flex items-center justify-center shadow-sm">
                            <Check className="h-3 w-3 text-white" />
                          </div>
                        )}
                      </div>
                      {/* Label */}
                      <div className="px-2 py-1.5">
                        <div className="text-[11px] font-semibold text-neutral-700 leading-tight">
                          {style.label}
                        </div>
                        <div className="text-[10px] text-neutral-400 leading-tight">
                          {style.desc}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Custom style textarea */}
                {coverStyle === "custom" && (
                  <textarea
                    value={customStyleText}
                    onChange={(e) => setCustomStyleText(e.target.value)}
                    placeholder="Describe your custom style..."
                    rows={2}
                    className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-sm bg-white text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 resize-none"
                  />
                )}
              </div>
            </div>

            {/* Colors — unified section */}
            <div className="space-y-2">
              <Label>Colors</Label>
              <div className="flex gap-2 flex-wrap">
                <ColorPickerPopover
                  value={lineColor}
                  onChange={setLineColor}
                  label="Line"
                  format="rgb-csv"
                />
                <ColorPickerPopover
                  value={nodeColorVariable}
                  onChange={setNodeColorVariable}
                  label="Variable"
                />
                <ColorPickerPopover
                  value={nodeColorMain}
                  onChange={setNodeColorMain}
                  label="Main"
                />
                <ColorPickerPopover
                  value={nodeColorConstant}
                  onChange={setNodeColorConstant}
                  label="Constant"
                />
              </div>
            </div>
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
