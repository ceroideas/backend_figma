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
        <Label className="text-sm">Add variable</Label>
        <div className="flex flex-wrap gap-1 mt-2">
          {availableVariables.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => onAddVariable(v)}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs border transition-colors ${
                isInFormula(v.id)
                  ? "bg-purple-100 border-purple-300 text-purple-700"
                  : "bg-gray-50 border-gray-200 hover:bg-gray-100"
              }`}
            >
              <Database className="h-3 w-3" />
              {v.name}
            </button>
          ))}
        </div>
      </div>

      <div>
        <Label className="text-sm">Add operators</Label>
        <div className="flex flex-wrap gap-1 mt-2">
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowCustomInput(!showCustomInput)}
              className="px-2 py-1 rounded-lg text-xs bg-blue-100 text-blue-800 font-bold border border-blue-200"
            >
              custom
            </button>
            {showCustomInput && (
              <div className="absolute top-full mt-1 left-0 z-10 bg-white border rounded-lg shadow-lg p-2 flex gap-1">
                <input
                  type="text"
                  value={customValue}
                  onChange={(e) => setCustomValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleAddCustom();
                  }}
                  className="w-20 h-7 rounded border px-2 text-xs"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={handleAddCustom}
                  className="h-7 px-2 rounded bg-[#000f55] text-white text-xs"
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
              className="px-2 py-1 rounded-lg text-xs bg-gray-50 border border-gray-200 hover:bg-gray-100 font-mono"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {calculos.length > 0 && (
        <div>
          <Label className="text-sm">Calculation</Label>
          <div className="flex flex-wrap gap-1 mt-2 p-2 border rounded-lg bg-gray-50 min-h-[40px]">
            {calculos.map((item, i) => (
              <button
                key={i}
                type="button"
                draggable
                onDragStart={() => setDragIndex(i)}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.currentTarget.classList.add("ring-2", "ring-primary/40");
                }}
                onDragLeave={(e) => {
                  e.currentTarget.classList.remove("ring-2", "ring-primary/40");
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  e.currentTarget.classList.remove("ring-2", "ring-primary/40");
                  if (dragIndex !== null) {
                    onReorder(dragIndex, i);
                    setDragIndex(null);
                  }
                }}
                onDragEnd={() => setDragIndex(null)}
                onClick={() => onRemoveItem(i)}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs cursor-grab active:cursor-grabbing transition-colors hover:bg-red-50 hover:border-red-200 hover:scale-105 ${
                  item.operator
                    ? "bg-blue-50 border border-blue-200 text-blue-700 font-mono"
                    : "bg-purple-50 border border-purple-200 text-purple-700"
                } ${dragIndex === i ? "opacity-50" : ""}`}
              >
                {!item.operator && (
                  <Database className="h-3 w-3" />
                )}
                {item.name}
                <X className="h-3 w-3 ml-1 opacity-50" />
              </button>
            ))}
          </div>
          {formulaPreview !== null && (
            <div className="mt-2 text-xs text-muted-foreground">
              Result: <span className="font-medium text-foreground">€{formulaPreview.toLocaleString("de-DE", { minimumFractionDigits: 2 })}</span>
            </div>
          )}
        </div>
      )}
    </>
  );
}
