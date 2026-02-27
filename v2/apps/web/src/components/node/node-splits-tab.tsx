"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Trash2, ChevronDown, ChevronRight } from "lucide-react";

// Splits structure: Record<dimensionName, Record<categoryName, Record<year, share>>>
type SplitsData = Record<string, Record<string, Record<string, number>>>;

interface NodeSplitsTabProps {
  splits: SplitsData | null;
  onSplitsChange: (splits: SplitsData | null) => void;
  yearFrom: number;
  yearTo: number;
}

export function NodeSplitsTab({
  splits,
  onSplitsChange,
  yearFrom,
  yearTo,
}: NodeSplitsTabProps) {
  const [expandedDims, setExpandedDims] = useState<Set<string>>(new Set(
    splits ? Object.keys(splits) : []
  ));
  const [newDimName, setNewDimName] = useState("");
  const [newCategoryNames, setNewCategoryNames] = useState<Record<string, string>>({});

  const years: string[] = [];
  for (let y = yearFrom; y <= yearTo; y++) {
    years.push(String(y));
  }

  const currentSplits: SplitsData = splits ?? {};

  function toggleDim(dim: string) {
    const next = new Set(expandedDims);
    if (next.has(dim)) next.delete(dim);
    else next.add(dim);
    setExpandedDims(next);
  }

  function addDimension() {
    const name = newDimName.trim();
    if (!name || currentSplits[name]) return;

    const updated = { ...currentSplits };
    // Create dimension with one default category
    const defaultYears: Record<string, number> = {};
    years.forEach((y) => { defaultYears[y] = 1.0; });
    updated[name] = { "Category 1": { ...defaultYears } };

    onSplitsChange(updated);
    setNewDimName("");
    setExpandedDims((prev) => new Set([...prev, name]));
  }

  function deleteDimension(dim: string) {
    const updated = { ...currentSplits };
    delete updated[dim];
    onSplitsChange(Object.keys(updated).length > 0 ? updated : null);
    setExpandedDims((prev) => {
      const next = new Set(prev);
      next.delete(dim);
      return next;
    });
  }

  function addCategory(dim: string) {
    const catName = (newCategoryNames[dim] || "").trim();
    if (!catName || currentSplits[dim]?.[catName]) return;

    const updated = { ...currentSplits };
    const defaultYears: Record<string, number> = {};
    years.forEach((y) => { defaultYears[y] = 0; });
    updated[dim] = { ...updated[dim], [catName]: { ...defaultYears } };

    onSplitsChange(updated);
    setNewCategoryNames((prev) => ({ ...prev, [dim]: "" }));
  }

  function deleteCategory(dim: string, cat: string) {
    const updated = { ...currentSplits };
    const { [cat]: _, ...rest } = updated[dim];
    if (Object.keys(rest).length === 0) {
      delete updated[dim];
    } else {
      updated[dim] = rest;
    }
    onSplitsChange(Object.keys(updated).length > 0 ? updated : null);
  }

  function updateShare(dim: string, cat: string, year: string, value: number) {
    const updated = { ...currentSplits };
    updated[dim] = { ...updated[dim] };
    updated[dim][cat] = { ...updated[dim][cat], [year]: value };
    onSplitsChange(updated);
  }

  // Calculate total per year per dimension
  function dimTotals(dim: string): Record<string, number> {
    const totals: Record<string, number> = {};
    years.forEach((y) => { totals[y] = 0; });
    const categories = currentSplits[dim] ?? {};
    for (const catData of Object.values(categories)) {
      years.forEach((y) => {
        totals[y] += catData[y] ?? 0;
      });
    }
    return totals;
  }

  const dims = Object.keys(currentSplits);

  return (
    <div className="space-y-4">
      {/* Add dimension */}
      <div className="flex items-center gap-2">
        <Input
          value={newDimName}
          onChange={(e) => setNewDimName(e.target.value)}
          placeholder="Dimension name (e.g., meal_period)"
          className="flex-1 h-8 text-sm"
          onKeyDown={(e) => { if (e.key === "Enter") addDimension(); }}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addDimension}
          disabled={!newDimName.trim()}
          className="gap-1"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Dimension
        </Button>
      </div>

      {dims.length === 0 && (
        <p className="text-sm text-neutral-400 text-center py-6">
          No splits defined. Add a dimension to break this node&apos;s value into categories.
        </p>
      )}

      {/* Dimension list */}
      {dims.map((dim) => {
        const isExpanded = expandedDims.has(dim);
        const categories = Object.keys(currentSplits[dim] ?? {});
        const totals = dimTotals(dim);

        return (
          <div key={dim} className="border rounded-xl overflow-hidden">
            {/* Dimension header */}
            <div className="flex items-center justify-between px-3 py-2 bg-neutral-50 border-b">
              <button
                type="button"
                onClick={() => toggleDim(dim)}
                className="flex items-center gap-1.5 font-medium text-sm text-neutral-800"
              >
                {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                {dim}
                <span className="text-xs text-neutral-400 font-normal">
                  ({categories.length} {categories.length === 1 ? "category" : "categories"})
                </span>
              </button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => deleteDimension(dim)}
                className="h-7 px-2 text-red-500 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>

            {/* Dimension body */}
            {isExpanded && (
              <div className="p-3">
                {/* Year grid */}
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="text-neutral-500">
                        <th className="text-left px-2 py-1.5 font-medium min-w-[100px]">Category</th>
                        {years.map((y) => (
                          <th key={y} className="text-center px-2 py-1.5 font-medium w-16">{y}</th>
                        ))}
                        <th className="w-8"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {categories.map((cat) => (
                        <tr key={cat} className="border-t border-neutral-100">
                          <td className="px-2 py-1.5 font-medium text-neutral-700">{cat}</td>
                          {years.map((y) => (
                            <td key={y} className="px-1 py-1">
                              <input
                                type="number"
                                step="0.01"
                                min="0"
                                max="1"
                                value={currentSplits[dim]?.[cat]?.[y] ?? 0}
                                onChange={(e) => updateShare(dim, cat, y, parseFloat(e.target.value) || 0)}
                                className="w-full h-7 text-center rounded border border-neutral-200 text-xs bg-white outline-none focus:ring-1 focus:ring-teal-300"
                              />
                            </td>
                          ))}
                          <td className="px-1 py-1">
                            <button
                              type="button"
                              onClick={() => deleteCategory(dim, cat)}
                              className="p-1 rounded hover:bg-red-50 text-neutral-400 hover:text-red-500 transition-colors"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </td>
                        </tr>
                      ))}
                      {/* Totals row */}
                      <tr className="border-t-2 border-neutral-200 font-semibold">
                        <td className="px-2 py-1.5 text-neutral-500">Total</td>
                        {years.map((y) => {
                          const total = totals[y];
                          const isValid = Math.abs(total - 1.0) < 0.01;
                          return (
                            <td key={y} className="px-1 py-1.5 text-center">
                              <span className={isValid ? "text-emerald-600" : "text-red-500"}>
                                {total.toFixed(2)}
                              </span>
                            </td>
                          );
                        })}
                        <td></td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Add category */}
                <div className="flex items-center gap-2 mt-3">
                  <Input
                    value={newCategoryNames[dim] ?? ""}
                    onChange={(e) => setNewCategoryNames((prev) => ({ ...prev, [dim]: e.target.value }))}
                    placeholder="Category name"
                    className="flex-1 h-7 text-xs"
                    onKeyDown={(e) => { if (e.key === "Enter") addCategory(dim); }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => addCategory(dim)}
                    disabled={!(newCategoryNames[dim] || "").trim()}
                    className="h-7 text-xs gap-1"
                  >
                    <Plus className="h-3 w-3" />
                    Add Category
                  </Button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
