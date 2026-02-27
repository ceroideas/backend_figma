"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Sparkles, Loader2, X, ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const STRATEGY_COLORS = [
  "#14b8a6", "#0d9488", "#3b82f6", "#6366f1",
  "#8b5cf6", "#ec4899", "#ef4444", "#f59e0b",
  "#10b981", "#06b6d4",
];

const STRATEGY_ICONS = [
  "\u{1F680}", "\u{1F30D}", "\u{1F4C8}", "\u{1F3AF}",
  "\u{2694}\u{FE0F}", "\u{1F6E1}\u{FE0F}", "\u{1F4A1}", "\u{1F3C6}",
  "\u{26A1}", "\u{1F331}", "\u{1F52C}", "\u{1F3D7}\u{FE0F}",
];

interface StrategyProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: {
    name: string;
    description?: string | null;
    color?: string | null;
    icon?: string | null;
    coverImage?: string | null;
  };
  onSave: (data: {
    name: string;
    description: string | null;
    color: string | null;
    icon: string | null;
    coverImage: string | null;
  }) => void;
  isPending?: boolean;
  aiCover?: {
    strategyProfileId: string;
    projectName: string;
  };
}

export function StrategyProfileDialog({
  open,
  onOpenChange,
  initialData,
  onSave,
  isPending,
  aiCover,
}: StrategyProfileDialogProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState(STRATEGY_COLORS[0]);
  const [icon, setIcon] = useState("");
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [coverPrompt, setCoverPrompt] = useState("");
  const [generatingAiCover, setGeneratingAiCover] = useState(false);

  useEffect(() => {
    if (open && initialData) {
      setName(initialData.name);
      setDescription(initialData.description ?? "");
      setColor(initialData.color ?? STRATEGY_COLORS[0]);
      setIcon(initialData.icon ?? "");
      setCoverImage(initialData.coverImage ?? null);
      setCoverPrompt("");
    } else if (open) {
      setName("");
      setDescription("");
      setColor(STRATEGY_COLORS[0]);
      setIcon("");
      setCoverImage(null);
      setCoverPrompt("");
    }
  }, [open, initialData]);

  const handleGenerateAiCover = async () => {
    if (!aiCover) return;
    setGeneratingAiCover(true);
    try {
      const res = await fetch("/api/generate-strategy-cover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          strategyProfileId: aiCover.strategyProfileId,
          strategyName: name || aiCover.strategyProfileId,
          projectName: aiCover.projectName,
          prompt: coverPrompt.trim() || undefined,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to generate cover");
      }
      const data = await res.json();
      if (data.image) {
        setCoverImage(data.image);
      }
    } catch {
      // Error is visible via the button state reset
    } finally {
      setGeneratingAiCover(false);
    }
  };

  const handleSubmit = () => {
    if (!name.trim()) return;
    onSave({
      name: name.trim(),
      description: description.trim() || null,
      color,
      icon: icon || null,
      coverImage,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onClose={() => onOpenChange(false)} className="sm:max-w-lg">
        {/* Live preview header */}
        <div className="relative -mx-6 -mt-6 mb-4 rounded-t-lg overflow-hidden">
          <div className="relative h-32">
            {coverImage ? (
              <img
                src={coverImage}
                alt=""
                className="w-full h-full object-cover"
              />
            ) : (
              <div
                className="w-full h-full"
                style={{
                  background: `linear-gradient(135deg, ${color}, ${color}88, ${color}33)`,
                }}
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
            <div className="absolute inset-x-0 bottom-0 px-6 pb-4">
              <div className="flex items-center gap-2">
                {icon && <span className="text-xl drop-shadow-md">{icon}</span>}
                <span className="text-white font-semibold text-lg drop-shadow-sm">
                  {name || "Strategy Name"}
                </span>
              </div>
            </div>
          </div>
        </div>

        <DialogHeader>
          <DialogTitle className="text-base">
            {initialData ? "Edit Strategy Profile" : "New Strategy Profile"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5 mt-2">
          {/* Name */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
              Name
            </label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. International Expansion"
              autoFocus
              className="h-10"
            />
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
              Description
            </label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short tagline for this strategy"
              className="h-10"
            />
          </div>

          {/* Color + Icon row */}
          <div className="grid grid-cols-2 gap-5">
            {/* Color */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
                Color
              </label>
              <div className="flex flex-wrap gap-1.5">
                {STRATEGY_COLORS.map((c) => (
                  <button
                    key={c}
                    className={cn(
                      "w-7 h-7 rounded-full transition-all duration-150",
                      color === c
                        ? "ring-2 ring-neutral-900 ring-offset-2 scale-110"
                        : "hover:scale-105 ring-1 ring-black/5"
                    )}
                    style={{ backgroundColor: c }}
                    onClick={() => setColor(c)}
                  />
                ))}
              </div>
            </div>

            {/* Icon */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
                Icon
              </label>
              <div className="flex flex-wrap gap-1">
                {STRATEGY_ICONS.map((emoji) => (
                  <button
                    key={emoji}
                    className={cn(
                      "w-8 h-8 rounded-lg flex items-center justify-center text-base transition-all duration-150",
                      icon === emoji
                        ? "bg-neutral-900 shadow-sm scale-105"
                        : "bg-neutral-100 hover:bg-neutral-200"
                    )}
                    onClick={() => setIcon(icon === emoji ? "" : emoji)}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Cover Image */}
          <div className="space-y-2">
            <label className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
              Cover Image
            </label>
            {aiCover && (
              <textarea
                value={coverPrompt}
                onChange={(e) => setCoverPrompt(e.target.value)}
                placeholder="Describe the cover you want, e.g. 'Futuristic cityscape with growth arrows'... Leave empty for auto-generated prompt based on strategy name."
                rows={2}
                className="w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs text-neutral-700 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-400 resize-none"
              />
            )}
            <div className="flex items-center gap-2">
              {aiCover && (
                <button
                  onClick={handleGenerateAiCover}
                  disabled={generatingAiCover || !name.trim()}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium transition-colors",
                    "bg-gradient-to-r from-teal-500 to-cyan-500 text-white",
                    "hover:from-teal-600 hover:to-cyan-600",
                    "disabled:opacity-50 disabled:cursor-not-allowed"
                  )}
                >
                  {generatingAiCover ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                  {generatingAiCover ? "Generating..." : "AI Cover"}
                </button>
              )}
              {coverImage && (
                <button
                  onClick={() => setCoverImage(null)}
                  className="flex items-center gap-1 px-3 py-2.5 rounded-xl text-xs font-medium text-red-500 bg-red-50 hover:bg-red-100 transition-colors"
                >
                  <X className="h-3.5 w-3.5" />
                  Remove
                </button>
              )}
              {!coverImage && !aiCover && (
                <span className="text-[11px] text-neutral-400 flex items-center gap-1.5">
                  <ImageIcon className="h-3.5 w-3.5" />
                  Optional cover image
                </span>
              )}
            </div>
          </div>
        </div>

        <DialogFooter className="mt-6">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!name.trim() || isPending}
            className="bg-neutral-900 text-white hover:bg-neutral-800"
          >
            {isPending ? "Saving..." : initialData ? "Update Strategy" : "Create Strategy"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
