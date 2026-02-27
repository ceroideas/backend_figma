"use client";

import { useState, useEffect, useCallback } from "react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { UniteChart } from "@/components/scenery/unite-chart";
import { ChevronDown, ChevronRight } from "lucide-react";

interface NodeValuesTabProps {
  sceneries: Array<{
    id: number;
    name: string;
    years: Record<string, number>;
    dynamicYears: unknown;
  }>;
  selectedSceneryIndex: number;
  onSceneryChange: (index: number) => void;
  defaultYear: number;
  yearFrom: number;
  yearTo: number;
  variableUnidad: string;
  onUnitChange: (value: string) => void;
  sceneryYears: Record<string, number>;
  onSceneryYearsChange: (years: Record<string, number>) => void;
  isEditing: boolean;
  description: string;
  onDescriptionChange: (desc: string) => void;
}

export function NodeValuesTab({
  sceneries,
  selectedSceneryIndex,
  onSceneryChange,
  defaultYear,
  yearFrom,
  yearTo,
  variableUnidad,
  onUnitChange,
  sceneryYears,
  onSceneryYearsChange,
  isEditing,
  description,
  onDescriptionChange,
}: NodeValuesTabProps) {
  const [localYears, setLocalYears] = useState<Record<string, number>>({});
  const [growthPct, setGrowthPct] = useState<number>(0);
  const [chartKey, setChartKey] = useState(0);
  const [showDetails, setShowDetails] = useState(false);

  // Initialize local years from scenery data
  useEffect(() => {
    const filled: Record<string, number> = {};
    for (let y = yearFrom; y <= yearTo; y++) {
      filled[String(y)] = sceneryYears[String(y)] ?? 0;
    }
    setLocalYears(filled);
    setChartKey((k) => k + 1);
  }, [sceneryYears, yearFrom, yearTo]);

  function handleYearChange(year: string, value: string) {
    let numVal: number;
    if (value.includes("%")) {
      numVal = parseFloat(value.replace("%", "")) / 100;
    } else {
      numVal = parseFloat(value) || 0;
    }
    const updated = { ...localYears, [year]: numVal };
    setLocalYears(updated);
    onSceneryYearsChange(updated);
    // Update the unit value if this is the default year
    if (year === String(defaultYear)) {
      onUnitChange(value);
    }
    setChartKey((k) => k + 1);
  }

  const handleChartDrag = useCallback(
    (year: string, value: string) => {
      const numVal = parseFloat(value) || 0;
      const updated = { ...localYears, [year]: numVal };
      setLocalYears(updated);
      onSceneryYearsChange(updated);
      if (year === String(defaultYear)) {
        onUnitChange(String(numVal));
      }
      setChartKey((k) => k + 1);
    },
    [localYears, defaultYear, onSceneryYearsChange, onUnitChange]
  );

  function handleApplyGrowth() {
    const decimal = growthPct / 100;
    const updated = { ...localYears };
    let baseVal = updated[String(defaultYear)] ?? 0;

    const yearKeys = Object.keys(updated).sort();
    for (const year of yearKeys) {
      if (parseInt(year) > defaultYear) {
        updated[year] = baseVal * (1 + decimal);
        baseVal = updated[year];
      }
    }
    setLocalYears(updated);
    onSceneryYearsChange(updated);
    setChartKey((k) => k + 1);
  }

  // Calculate % change from previous year
  function pctChange(yearKey: string): string | null {
    const yr = parseInt(yearKey);
    const prev = localYears[String(yr - 1)];
    const curr = localYears[yearKey];
    if (prev === undefined || prev === 0) return null;
    const pct = ((curr - prev) / Math.abs(prev)) * 100;
    return `${pct >= 0 ? "+" : ""}${pct.toFixed(1)}%`;
  }

  // Max value for sparkline bars
  const maxVal = Math.max(...Object.values(localYears).map(Math.abs), 1);

  const yearKeys = Object.keys(localYears).sort();

  return (
    <div className="space-y-4">
      {/* Scenario selector */}
      {sceneries.length > 1 && (
        <div className="flex gap-1.5">
          {sceneries.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onSceneryChange(idx)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                idx === selectedSceneryIndex
                  ? "bg-teal-600 text-white"
                  : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>
      )}

      {/* Year values grid */}
      <div className="border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-neutral-50 border-b">
              <th className="text-left px-3 py-2 font-medium text-neutral-500">Year</th>
              <th className="text-right px-3 py-2 font-medium text-neutral-500">Value</th>
              <th className="text-right px-3 py-2 font-medium text-neutral-500 w-16">&Delta;%</th>
              <th className="px-3 py-2 w-24"></th>
            </tr>
          </thead>
          <tbody>
            {yearKeys.map((yearKey) => {
              const change = pctChange(yearKey);
              const val = localYears[yearKey] ?? 0;
              const barWidth = maxVal > 0 ? (Math.abs(val) / maxVal) * 100 : 0;

              return (
                <tr key={yearKey} className="border-b last:border-b-0 hover:bg-neutral-50/50">
                  <td className="px-3 py-2 font-semibold text-neutral-900">
                    {yearKey}
                  </td>
                  <td className="px-3 py-2 text-right">
                    <input
                      type="text"
                      value={localYears[yearKey] ?? 0}
                      onChange={(e) => handleYearChange(yearKey, e.target.value)}
                      onKeyDown={(e) => {
                        if (
                          !/[0-9%.\-]/.test(e.key) &&
                          e.key !== "Backspace" &&
                          e.key !== "Tab"
                        ) {
                          e.preventDefault();
                        }
                      }}
                      className="w-full text-right font-mono text-sm bg-transparent outline-none focus:bg-white focus:ring-1 focus:ring-teal-300 rounded px-2 py-1 transition-colors"
                    />
                  </td>
                  <td className="px-3 py-2 text-right text-xs font-medium">
                    {change ? (
                      <span className={change.startsWith("+") ? "text-emerald-600" : "text-red-500"}>
                        {change}
                      </span>
                    ) : (
                      <span className="text-neutral-300">&mdash;</span>
                    )}
                  </td>
                  <td className="px-3 py-2">
                    <div className="h-3 bg-neutral-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-teal-400 rounded-full transition-all"
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Growth controls */}
      <div className="flex items-center gap-3">
        <label className="text-xs font-semibold text-neutral-500">Growth %</label>
        <input
          type="number"
          value={growthPct}
          onChange={(e) => setGrowthPct(parseFloat(e.target.value) || 0)}
          className="w-20 h-8 rounded-lg border border-neutral-200 px-2 text-sm bg-neutral-50 outline-none focus:ring-1 focus:ring-teal-300"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleApplyGrowth}
          className="text-xs"
        >
          Apply to all
        </Button>
      </div>

      {/* Mini chart */}
      {isEditing && yearKeys.length > 0 && (
        <div className="h-[180px] rounded-xl border border-neutral-100 bg-neutral-50/30 p-2">
          <UniteChart
            yearKeys={yearKeys}
            modelYears={localYears}
            chartKey={chartKey}
            isLocked={false}
            onYearValueChange={handleChartDrag}
          />
        </div>
      )}

      {/* Collapsible Details */}
      <button
        type="button"
        onClick={() => setShowDetails(!showDetails)}
        className="flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-neutral-700 transition-colors"
      >
        {showDetails ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
        Details
      </button>
      {showDetails && (
        <div className="space-y-3 pl-5 border-l-2 border-neutral-100">
          <div>
            <Label className="text-xs text-neutral-500">Description</Label>
            <textarea
              value={description}
              onChange={(e) => onDescriptionChange(e.target.value)}
              placeholder="Add a description..."
              className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm min-h-[60px] bg-neutral-50 outline-none focus:ring-1 focus:ring-teal-300"
            />
          </div>
        </div>
      )}
    </div>
  );
}
