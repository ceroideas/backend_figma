"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface NodeFormFieldsProps {
  constante: boolean;
  variableName: string;
  variableDescription: string;
  isEditing: boolean;
  onToggleSwitch: (isConst: boolean) => void;
  onNameChange: (name: string) => void;
  onDescriptionChange: (desc: string) => void;
}

export function NodeFormFields({
  constante,
  variableName,
  variableDescription,
  onToggleSwitch,
  onNameChange,
  onDescriptionChange,
}: NodeFormFieldsProps) {
  return (
    <>
      <div className="flex rounded-xl bg-neutral-100 p-1">
        <button
          type="button"
          className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${
            constante
              ? "bg-teal-600 text-white shadow-sm"
              : "text-neutral-500 hover:text-neutral-700"
          }`}
          onClick={() => onToggleSwitch(true)}
        >
          Constant
        </button>
        <button
          type="button"
          className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${
            !constante
              ? "bg-teal-600 text-white shadow-sm"
              : "text-neutral-500 hover:text-neutral-700"
          }`}
          onClick={() => onToggleSwitch(false)}
        >
          Variable
        </button>
      </div>

      <div>
        <Label className="text-sm font-medium text-neutral-500">Variable name (*)</Label>
        <Input
          value={variableName}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="Insert a name"
          className="mt-1.5"
        />
      </div>

      <div>
        <Label className="text-sm font-medium text-neutral-500">Description</Label>
        <textarea
          value={variableDescription}
          onChange={(e) => onDescriptionChange(e.target.value)}
          placeholder="Insert a description"
          className="mt-1.5 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2.5 text-base text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-teal-300/50 min-h-[80px] transition-colors"
        />
      </div>
    </>
  );
}
