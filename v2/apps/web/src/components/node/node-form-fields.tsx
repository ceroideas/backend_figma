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
      <div className="flex rounded-lg border overflow-hidden">
        <button
          type="button"
          className={`flex-1 py-2 text-sm font-medium transition-colors ${
            constante
              ? "bg-[#000f55] text-white"
              : "bg-gray-50 text-gray-600 hover:bg-gray-100"
          }`}
          onClick={() => onToggleSwitch(true)}
        >
          Constant
        </button>
        <button
          type="button"
          className={`flex-1 py-2 text-sm font-medium transition-colors ${
            !constante
              ? "bg-[#000f55] text-white"
              : "bg-gray-50 text-gray-600 hover:bg-gray-100"
          }`}
          onClick={() => onToggleSwitch(false)}
        >
          Variable
        </button>
      </div>

      <div>
        <Label className="text-sm">Variable name (*)</Label>
        <Input
          value={variableName}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="Insert a name"
          className="mt-1"
        />
      </div>

      <div>
        <Label className="text-sm">Description</Label>
        <textarea
          value={variableDescription}
          onChange={(e) => onDescriptionChange(e.target.value)}
          placeholder="Insert a description"
          className="mt-1 w-full rounded-md border px-3 py-2 text-sm min-h-[60px]"
        />
      </div>
    </>
  );
}
