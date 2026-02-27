"use client";

import { Label } from "@/components/ui/label";
import {
  type DistributionShape,
  DISTRIBUTION_NAMES,
  DistributionChartPreview,
  DistributionParams,
} from "@/components/shared/distribution-chart";

interface ConstantValueEditorProps {
  defaultYear: number;
  variableUnidad: string;
  isEditing: boolean;
  sceneryId: string | null;
  distShape: DistributionShape;
  chartKey: number;
  onUnitChange: (value: string) => void;
  onDistShapeChange: (shape: DistributionShape) => void;
  onChartKeyIncrement: () => void;
  onOpenUnite?: () => void;
  onDistParamChange: (key: keyof DistributionShape, value: string) => void;
}

export function ConstantValueEditor({
  defaultYear,
  variableUnidad,
  isEditing,
  sceneryId,
  distShape,
  chartKey,
  onUnitChange,
  onDistShapeChange,
  onChartKeyIncrement,
  onOpenUnite,
  onDistParamChange,
}: ConstantValueEditorProps) {
  return (
    <div>
      <Label className="text-xs font-medium text-neutral-500">Edit Values</Label>
      <div className="flex items-center gap-2 mt-2">
        <div className="flex items-center rounded-lg overflow-hidden border border-neutral-200 flex-1">
          <span className="px-3 py-2 bg-neutral-100 text-neutral-600 text-xs font-semibold whitespace-nowrap">
            {defaultYear} :
          </span>
          <input
            type="text"
            value={variableUnidad}
            onChange={(e) => onUnitChange(e.target.value)}
            onKeyDown={(e) => {
              if (
                !/[0-9%.\\-]/.test(e.key) &&
                e.key !== "Backspace" &&
                e.key !== "Tab"
              ) {
                e.preventDefault();
              }
            }}
            className="px-3 py-2 bg-neutral-50 text-neutral-900 text-sm border-l border-neutral-200 w-32 outline-none focus:bg-white transition-colors"
          />
        </div>
        {isEditing && sceneryId && onOpenUnite && (
          <button
            type="button"
            onClick={onOpenUnite}
            className="text-neutral-500 text-xs font-medium whitespace-nowrap cursor-pointer hover:text-neutral-900 hover:underline transition-colors"
          >
            All years
          </button>
        )}
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between">
          <Label className="text-xs font-medium text-neutral-500">Distribution shape</Label>
          <select
            value={distShape.name}
            onChange={(e) => {
              onDistShapeChange({ ...distShape, name: e.target.value });
              onChartKeyIncrement();
            }}
            className="h-7 rounded-lg border border-neutral-200 px-2 text-xs text-neutral-600 focus:outline-none focus:ring-2 focus:ring-neutral-300"
          >
            {DISTRIBUTION_NAMES.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>

        <DistributionChartPreview dist={distShape} chartKey={chartKey} />
        <DistributionParams dist={distShape} onChange={onDistParamChange} />
      </div>
    </div>
  );
}
