"use client";

import { Database, X, Minus, Divide, Equal, Plus } from "lucide-react";
import { OPERATOR_LABELS } from "@ztris/shared";
import type { CalcItem } from "@ztris/shared";

interface DynamicYearFormulaPopoverProps {
  variables: Array<{ name: string; id: string }>;
  calculos: CalcItem[];
  showCustomInput: boolean;
  customValue: string;
  onSetShowCustomInput: (show: boolean) => void;
  onSetCustomValue: (value: string) => void;
  onAddVariable: (variable: { id: string; name: string }) => void;
  onAddCalculo: (operator: string) => void;
  onAddCustom: () => void;
  onRemoveItem: (index: number) => void;
  isInFormula: (id: number | string) => boolean;
}

export function DynamicYearFormulaPopover({
  variables,
  calculos,
  showCustomInput,
  customValue,
  onSetShowCustomInput,
  onSetCustomValue,
  onAddVariable,
  onAddCalculo,
  onAddCustom,
  onRemoveItem,
  isInFormula,
}: DynamicYearFormulaPopoverProps) {
  return (
    <div className="border border-neutral-200 rounded-xl p-4 bg-white shadow-lg space-y-4 max-w-[400px]">
      <div>
        <p className="text-sm font-medium mb-2">Add variable</p>
        <div className="flex flex-wrap gap-1">
          {variables.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => onAddVariable(v)}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs border transition-colors ${
                isInFormula(v.id)
                  ? "bg-neutral-900/[0.06] border-neutral-300 text-neutral-900"
                  : "bg-neutral-50 border-neutral-200 hover:bg-neutral-100"
              }`}
            >
              <Database className="h-3 w-3" />
              {v.name}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-sm font-medium mb-2">Add operators</p>
        <div className="flex flex-wrap gap-1">
          <div className="relative">
            <button
              type="button"
              onClick={() => onSetShowCustomInput(!showCustomInput)}
              className="px-2 py-1 rounded-lg text-xs bg-neutral-100 text-neutral-700 font-bold border border-neutral-200"
            >
              custom
            </button>
            {showCustomInput && (
              <div className="absolute top-full mt-1 left-0 z-10 bg-white border border-neutral-200 rounded-lg shadow-lg p-2 flex gap-1">
                <input
                  type="text"
                  value={customValue}
                  onChange={(e) => onSetCustomValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") onAddCustom();
                  }}
                  className="w-20 h-7 rounded border px-2 text-xs"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={onAddCustom}
                  className="h-7 px-2 rounded bg-neutral-900 text-white text-xs"
                >
                  Save
                </button>
              </div>
            )}
          </div>
          {Object.entries(OPERATOR_LABELS).map(([op, label]) => {
            let icon = null;
            if (op === "+") icon = <Plus className="h-3 w-3" />;
            else if (op === "-") icon = <Minus className="h-3 w-3" />;
            else if (op === "*") icon = <X className="h-3 w-3" />;
            else if (op === "/") icon = <Divide className="h-3 w-3" />;
            else if (op === "=") icon = <Equal className="h-3 w-3" />;
            return (
              <button
                key={op}
                type="button"
                onClick={() => onAddCalculo(op)}
                className="inline-flex items-center gap-0.5 px-2 py-1 rounded-lg text-xs bg-neutral-50 border border-neutral-200 hover:bg-neutral-100 font-mono"
                title={op}
              >
                {icon || label}
                {icon && <span className="text-[10px]">{label}</span>}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <p className="text-sm font-medium mb-2">Calculation</p>
        <div className="flex flex-wrap gap-1 p-2 border border-neutral-200 rounded-lg bg-neutral-50 min-h-[40px]">
          {calculos.map((item, i) => (
            <button
              key={i}
              type="button"
              onClick={() => onRemoveItem(i)}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs cursor-pointer transition-colors hover:bg-red-50 hover:border-red-200 hover:scale-105 ${
                item.operator
                  ? "bg-neutral-50 border border-neutral-200 text-neutral-700 font-mono"
                  : "bg-neutral-100 border border-neutral-200 text-neutral-700"
              }`}
            >
              {!item.operator && <Database className="h-3 w-3" />}
              {item.name}
              <X className="h-3 w-3 ml-1 opacity-50" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
