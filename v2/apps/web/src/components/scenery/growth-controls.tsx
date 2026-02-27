"use client";

interface GrowthControlsProps {
  percentageGrowth: number;
  onPercentageChange: (value: number) => void;
  onApplyGrowth: () => void;
}

export function GrowthControls({
  percentageGrowth,
  onPercentageChange,
  onApplyGrowth,
}: GrowthControlsProps) {
  return (
    <div className="flex items-center gap-4 px-5 py-2">
      <label
        className="text-sm font-bold whitespace-nowrap text-neutral-700"
      >
        Default growth
      </label>
      <input
        type="number"
        value={percentageGrowth}
        onChange={(e) => onPercentageChange(parseFloat(e.target.value) || 0)}
        className="w-20 h-9 rounded-md border px-2 text-sm bg-neutral-100 text-neutral-700"
      />
      <button
        type="button"
        onClick={onApplyGrowth}
        className="rounded-full px-4 py-2 text-sm font-semibold border text-neutral-700 border-neutral-300"
      >
        Apply
      </button>
    </div>
  );
}
