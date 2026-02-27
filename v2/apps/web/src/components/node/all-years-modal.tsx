"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { UniteChart } from "@/components/scenery/unite-chart";

interface AllYearsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  nodeName: string;
  years: Record<string, number>;
  defaultYear: number;
  yearFrom: number;
  yearTo: number;
  isLocked?: boolean;
  onSave: (years: Record<string, number>) => void;
}

export function AllYearsModal({
  open,
  onOpenChange,
  nodeName,
  years,
  defaultYear,
  yearFrom,
  yearTo,
  isLocked = false,
  onSave,
}: AllYearsModalProps) {
  const [localYears, setLocalYears] = useState<Record<string, number>>({});
  const [growthPct, setGrowthPct] = useState<number>(0);
  const [chartKey, setChartKey] = useState(0);

  useEffect(() => {
    if (open) {
      // Initialize with provided years, filling missing years with 0
      const filled: Record<string, number> = {};
      for (let y = yearFrom; y <= yearTo; y++) {
        filled[String(y)] = years[String(y)] ?? 0;
      }
      setLocalYears(filled);
      setChartKey((k) => k + 1);
    }
  }, [open, years, yearFrom, yearTo]);

  function handleYearChange(year: string, value: string) {
    let numVal: number;
    if (value.includes("%")) {
      numVal = parseFloat(value.replace("%", "")) / 100;
    } else {
      numVal = parseFloat(value) || 0;
    }
    setLocalYears((prev) => ({ ...prev, [year]: numVal }));
    setChartKey((k) => k + 1);
  }

  const handleChartDrag = useCallback(
    (year: string, value: string) => {
      setLocalYears((prev) => ({ ...prev, [year]: parseFloat(value) || 0 }));
      setChartKey((k) => k + 1);
    },
    []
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
    setChartKey((k) => k + 1);
  }

  function handleSave() {
    onSave(localYears);
    onOpenChange(false);
  }

  const yearKeys = Object.keys(localYears).sort();

  // Calculate % change from previous year
  function pctChange(yearKey: string): string | null {
    const yr = parseInt(yearKey);
    const prev = localYears[String(yr - 1)];
    const curr = localYears[yearKey];
    if (prev === undefined || prev === 0) return null;
    const pct = ((curr - prev) / Math.abs(prev)) * 100;
    return `${pct >= 0 ? "+" : ""}${pct.toFixed(1)}%`;
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{nodeName} — All Years</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left: Year input grid */}
          <div className="flex-1 lg:w-[60%]">
            <Label className="text-sm font-medium text-neutral-500 mb-3 block">
              Year values
            </Label>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {yearKeys.map((yearKey) => {
                const change = pctChange(yearKey);
                return (
                  <div
                    key={yearKey}
                    className="rounded-xl border border-neutral-200 p-3 bg-white"
                  >
                    <label className="text-sm font-semibold text-neutral-900 block mb-1.5">
                      {yearKey}
                    </label>
                    <input
                      type="text"
                      value={localYears[yearKey] ?? 0}
                      onChange={(e) => handleYearChange(yearKey, e.target.value)}
                      disabled={isLocked}
                      onKeyDown={(e) => {
                        if (
                          !/[0-9%.\-]/.test(e.key) &&
                          e.key !== "Backspace" &&
                          e.key !== "Tab"
                        ) {
                          e.preventDefault();
                        }
                      }}
                      className="h-10 w-full rounded-lg border border-neutral-200 px-3 text-base font-mono bg-neutral-50 text-neutral-900 outline-none focus:ring-2 focus:ring-neutral-300 transition-colors"
                    />
                    {change && (
                      <p
                        className={`text-xs mt-1 font-medium ${
                          change.startsWith("+")
                            ? "text-emerald-600"
                            : "text-red-500"
                        }`}
                      >
                        {change}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Live line chart */}
          <div className="lg:w-[40%]">
            <Label className="text-sm font-medium text-neutral-500 mb-3 block">
              Preview
            </Label>
            <div className="h-[320px] rounded-xl border border-neutral-100 bg-neutral-50/30 p-3">
              <UniteChart
                yearKeys={yearKeys}
                modelYears={localYears}
                chartKey={chartKey}
                isLocked={isLocked}
                onYearValueChange={handleChartDrag}
              />
            </div>
          </div>
        </div>

        {/* Bottom bar: growth + actions */}
        <DialogFooter>
          <div className="flex items-center justify-between w-full gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <label className="text-sm font-semibold whitespace-nowrap text-neutral-700">
                Growth %
              </label>
              <input
                type="number"
                value={growthPct}
                onChange={(e) => setGrowthPct(parseFloat(e.target.value) || 0)}
                className="w-20 h-10 rounded-lg border border-neutral-200 px-2 text-sm bg-neutral-50 text-neutral-900 outline-none focus:ring-2 focus:ring-neutral-300"
              />
              <Button
                type="button"
                variant="outline"
                onClick={handleApplyGrowth}
                disabled={isLocked}
              >
                Apply
              </Button>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                className="bg-neutral-900 text-white hover:bg-neutral-800"
                onClick={handleSave}
                disabled={isLocked}
              >
                Save
              </Button>
            </div>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
