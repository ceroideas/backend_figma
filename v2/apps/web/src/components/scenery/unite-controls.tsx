"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus } from "lucide-react";

interface SceneryOption {
  id?: number;
  name: string;
}

interface UniteControlsProps {
  nodeName: string;
  sceneries: SceneryOption[];
  selectedEscenary: string;
  showForm: boolean;
  onSelectChange: (value: string) => void;
  onToggleCreateForm: () => void;
}

export function UniteControls({
  nodeName,
  sceneries,
  selectedEscenary,
  showForm,
  onSelectChange,
  onToggleCreateForm,
}: UniteControlsProps) {
  return (
    <div className="space-y-2">
      <div
        className="text-xl font-bold"
        style={{ color: "#000f55" }}
      >
        {nodeName}
      </div>
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <label
            className="block text-sm font-semibold mb-1"
            style={{ color: "#000f55" }}
          >
            Select a scenario
          </label>
          <select
            value={selectedEscenary}
            onChange={(e) => onSelectChange(e.target.value)}
            disabled={showForm}
            className="w-full h-9 rounded-md border px-3 text-sm"
            style={{ color: "#000f55" }}
          >
            <option value="#">Select a scenario</option>
            {sceneries.map((s, i) => (
              <option key={i} value={String(i)}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          onClick={onToggleCreateForm}
          className="mt-6 w-8 h-8 rounded-full bg-[#000f55] text-white flex items-center justify-center hover:bg-[#000f55]/80"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
