"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useState } from "react";

interface Simulation {
  id: string;
  name: string | null;
  color: string | null;
  steps: number | null;
  sceneryName: string | null;
}

interface CompareSelectorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  simulations: Simulation[];
  currentId: string;
  onSelect: (aId: string, bId: string) => void;
}

export function CompareSelector({
  open,
  onOpenChange,
  simulations,
  currentId,
  onSelect,
}: CompareSelectorProps) {
  const [selected, setSelected] = useState<string | null>(null);

  const others = simulations.filter((s) => s.id !== currentId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Compare with…</DialogTitle>
        </DialogHeader>

        <div className="space-y-1.5 max-h-60 overflow-y-auto">
          {others.length === 0 && (
            <p className="text-sm text-neutral-400 py-4 text-center">
              No other simulations to compare with
            </p>
          )}
          {others.map((sim) => (
            <button
              key={sim.id}
              type="button"
              onClick={() => setSelected(sim.id)}
              className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-left transition-colors ${
                selected === sim.id
                  ? "bg-neutral-100 ring-1 ring-neutral-300"
                  : "hover:bg-neutral-50"
              }`}
            >
              <div
                className="w-3 h-3 rounded-full shrink-0"
                style={{ backgroundColor: sim.color ?? "#14b8a6" }}
              />
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium text-neutral-800 truncate">
                  {sim.name ?? `Simulation #${sim.id.slice(0, 8)}`}
                </div>
                <div className="text-[10px] text-neutral-400">
                  {sim.steps?.toLocaleString("de-DE")} steps
                  {sim.sceneryName ? ` · ${sim.sceneryName}` : ""}
                </div>
              </div>
            </button>
          ))}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            size="sm"
            disabled={!selected}
            onClick={() => {
              if (selected) {
                onSelect(currentId, selected);
                onOpenChange(false);
              }
            }}
          >
            Compare
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
