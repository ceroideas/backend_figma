"use client";

import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Database, X } from "lucide-react";
import { OPERATOR_LABELS } from "@ztris/shared";
import { toast } from "sonner";

interface CalcItem {
  name: string;
  operator: boolean;
  id?: number | string;
  img?: string;
}

interface FormulaBuilderProps {
  calculos: CalcItem[];
  sendOperations: (number | string)[];
  availableVariables: Array<{ id: number; name: string }>;
  formulaPreview: number | null;
  onAddVariable: (variable: { id: number; name: string }) => void;
  onAddCalculo: (operator: string) => void;
  onAddCustom: (value: string) => void;
  onRemoveItem: (index: number) => void;
  onReorder: (fromIndex: number, toIndex: number) => void;
}

export function FormulaBuilder({
  calculos,
  sendOperations,
  availableVariables,
  formulaPreview,
  onAddVariable,
  onAddCalculo,
  onAddCustom,
  onRemoveItem,
  onReorder,
}: FormulaBuilderProps) {
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customValue, setCustomValue] = useState("");
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  function isInFormula(id: number | string): boolean {
    return sendOperations.includes(id);
  }

  function handleAddCustom() {
    if (!customValue) return;
    let value = customValue;
    if (value.includes("%")) {
      const numVal = parseFloat(value.replace("%", ""));
      value = String(numVal / 100);
    }
    onAddCustom(value);
    setCustomValue("");
    setShowCustomInput(false);
  }

  return (
    <>
      <div>
        <Label className="text-sm font-medium text-neutral-500">Add variable</Label>
        <div className="flex flex-wrap gap-1 mt-2">
          {availableVariables.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => onAddVariable(v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm border transition-colors ${
                isInFormula(v.id)
                  ? "bg-neutral-900 border-neutral-900 text-white"
                  : "bg-neutral-50 border-neutral-200 text-neutral-600 hover:bg-neutral-100"
              }`}
            >
              <Database className="h-3 w-3" />
              {v.name}
            </button>
          ))}
        </div>
      </div>

      <div>
        <Label className="text-sm font-medium text-neutral-500">Add operators</Label>
        <div className="flex flex-wrap gap-1 mt-2">
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowCustomInput(!showCustomInput)}
              className="px-3 py-1.5 rounded-lg text-sm font-bold border bg-neutral-100 border-neutral-200 text-neutral-700 hover:bg-neutral-200/70 transition-colors"
            >
              custom
            </button>
            {showCustomInput && (
              <div className="absolute top-full mt-1 left-0 z-10 bg-white border border-neutral-200/60 rounded-xl shadow-xl p-2 flex gap-1">
                <input
                  type="text"
                  value={customValue}
                  onChange={(e) => setCustomValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleAddCustom();
                  }}
                  className="w-20 h-7 rounded-lg border border-neutral-200 px-2 text-xs focus:outline-none focus:ring-2 focus:ring-neutral-300"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={handleAddCustom}
                  className="h-7 px-3 rounded-lg bg-neutral-900 text-white text-xs font-semibold hover:bg-neutral-800 transition-colors"
                >
                  Save
                </button>
              </div>
            )}
          </div>
          {Object.entries(OPERATOR_LABELS).map(([op, label]) => (
            <button
              key={op}
              type="button"
              onClick={() => onAddCalculo(op)}
              className="px-3 py-1.5 rounded-lg text-sm bg-neutral-50 border border-neutral-200 text-neutral-600 hover:bg-neutral-100 font-mono transition-colors"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {calculos.length > 0 && (
        <div>
          <Label className="text-sm font-medium text-neutral-500">Calculation</Label>
          <div className="flex flex-wrap gap-1.5 mt-2 p-3 border border-neutral-200 rounded-xl bg-neutral-50/50 min-h-[48px]">
            {calculos.map((item, i) => (
              <button
                key={i}
                type="button"
                draggable
                onDragStart={() => setDragIndex(i)}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.currentTarget.classList.add("ring-2", "ring-neutral-400");
                }}
                onDragLeave={(e) => {
                  e.currentTarget.classList.remove("ring-2", "ring-neutral-400");
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  e.currentTarget.classList.remove("ring-2", "ring-neutral-400");
                  if (dragIndex !== null) {
                    onReorder(dragIndex, i);
                    setDragIndex(null);
                  }
                }}
                onDragEnd={() => setDragIndex(null)}
                onClick={() => onRemoveItem(i)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm cursor-grab active:cursor-grabbing transition-colors hover:bg-red-50 hover:border-red-200 ${
                  item.operator
                    ? "bg-neutral-100 border border-neutral-300 text-neutral-700 font-mono"
                    : "bg-neutral-800 border border-neutral-800 text-white"
                } ${dragIndex === i ? "opacity-50" : ""}`}
              >
                {!item.operator && (
                  <Database className="h-3 w-3" />
                )}
                {item.name}
                <X className="h-3 w-3 ml-0.5 opacity-50" />
              </button>
            ))}
          </div>
          {formulaPreview !== null && (
            <div className="mt-2 text-sm text-neutral-500">
              Result: <span className="font-semibold text-neutral-900">{formulaPreview.toLocaleString("de-DE", { minimumFractionDigits: 2 })}</span>
            </div>
          )}
        </div>
      )}
    </>
  );
}
