"use client";

import { Label } from "@/components/ui/label";
import {
  type DistributionShape,
  DISTRIBUTION_NAMES,
  DistributionChartPreview,
  DistributionParams,
} from "@/components/shared/distribution-chart";

interface NodeDistributionTabProps {
  distShape: DistributionShape;
  chartKey: number;
  onShapeChange: (name: string) => void;
  onParamChange: (key: keyof DistributionShape, value: string) => void;
}

export function NodeDistributionTab({
  distShape,
  chartKey,
  onShapeChange,
  onParamChange,
}: NodeDistributionTabProps) {
  return (
    <div className="space-y-4">
      {/* Shape selector */}
      <div>
        <div className="flex items-center justify-between">
          <Label className="text-sm font-medium text-neutral-700">Distribution shape</Label>
          <select
            value={distShape.name}
            onChange={(e) => onShapeChange(e.target.value)}
            className="h-8 rounded-lg border border-neutral-200 px-2 text-xs bg-neutral-50 outline-none focus:ring-1 focus:ring-teal-300"
          >
            {DISTRIBUTION_NAMES.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Chart preview */}
      <div className="rounded-xl border border-neutral-100 bg-neutral-50/30 p-3">
        <DistributionChartPreview dist={distShape} chartKey={chartKey} />
      </div>

      {/* Parameters */}
      <div>
        <Label className="text-xs font-medium text-neutral-500 mb-2 block">Parameters</Label>
        <DistributionParams dist={distShape} onChange={onParamChange} />
      </div>

      {/* Distribution type */}
      <div>
        <Label className="text-xs font-medium text-neutral-500 mb-2 block">Sampling type</Label>
        <select
          value={distShape.type || "static"}
          onChange={(e) => onParamChange("type", e.target.value)}
          className="h-8 rounded-lg border border-neutral-200 px-2 text-xs bg-neutral-50 outline-none focus:ring-1 focus:ring-teal-300"
        >
          <option value="static">Static</option>
          <option value="dynamic">Dynamic</option>
        </select>
      </div>
    </div>
  );
}
