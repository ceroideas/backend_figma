"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface UniteSceneryFormProps {
  mode: "create" | "edit";
  yearKeys: string[];
  modelName: string;
  modelYears: Record<string, number>;
  modelLocked: boolean;
  defaultYear: number;
  onNameChange: (name: string) => void;
  onYearValueChange: (year: string, value: string) => void;
  onTogglePopover?: (year: string) => void;
  onLockedChange: () => void;
  onCreateScenery?: () => void;
}

export function UniteSceneryForm({
  mode,
  yearKeys,
  modelName,
  modelYears,
  modelLocked,
  defaultYear,
  onNameChange,
  onYearValueChange,
  onTogglePopover,
  onLockedChange,
  onCreateScenery,
}: UniteSceneryFormProps) {
  const numericKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!/[0-9%.]/.test(e.key) && e.key !== "Backspace" && e.key !== "Tab") {
      e.preventDefault();
    }
  };

  return (
    <div className="ml-[5%] space-y-4">
      <div style={{ width: "40%" }}>
        <Label className="text-sm text-neutral-900">Name</Label>
        <Input
          value={modelName}
          onChange={(e) => onNameChange(e.target.value)}
          disabled={modelLocked}
          className={mode === "edit" ? "mt-1 text-neutral-900" : "mt-1"}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        {yearKeys.map((yearKey) => (
          <div
            key={yearKey}
            className="space-y-1"
            style={mode === "edit" ? { width: "111px" } : undefined}
          >
            <label
              className={`text-sm font-${mode === "edit" ? "bold" : "semibold"} text-neutral-900 ${
                mode === "edit" ? "cursor-pointer" : ""
              }`}
              style={{ fontSize: "14px", lineHeight: "20px" }}
              onClick={mode === "edit" && onTogglePopover ? () => onTogglePopover(yearKey) : undefined}
            >
              {yearKey}
            </label>
            <input
              type="text"
              value={modelYears[yearKey] ?? 0}
              onChange={(e) => onYearValueChange(yearKey, e.target.value)}
              disabled={
                mode === "edit"
                  ? modelLocked && yearKey !== String(new Date().getFullYear())
                  : modelLocked
              }
              title={mode === "edit" ? String(modelYears[yearKey]) : undefined}
              onKeyDown={numericKeyDown}
              className="w-[111px] h-9 rounded-md border px-2 text-sm bg-neutral-100 text-neutral-900"
            />
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id={`locked-${mode}`}
          checked={modelLocked}
          onChange={onLockedChange}
          className="rounded"
        />
        <label htmlFor={`locked-${mode}`} className="text-sm">
          Block
        </label>
      </div>
      {mode === "create" && onCreateScenery && (
        <button
          type="button"
          onClick={onCreateScenery}
          className="rounded-xl px-6 py-2 text-sm font-semibold bg-neutral-900 text-white hover:bg-neutral-800"
        >
          Create
        </button>
      )}
    </div>
  );
}
