import type { ChartType } from '@core/types/chart';

/** Flat dot-path key → value map for override state */
export type OverrideMap = Record<string, string | number | boolean>;

/** Control types available in the sidebar */
export type ControlType = 'color' | 'number' | 'toggle' | 'dropdown';

/** Describes a single editable control in the sidebar */
export interface ControlDescriptor {
  key: string;
  label: string;
  category: string;
  type: ControlType;
  /** For 'number' controls */
  min?: number;
  max?: number;
  step?: number;
  /** For 'dropdown' controls */
  options?: { label: string; value: string }[];
}

/** Schema for a chart's playground controls */
export interface ChartSchema {
  chartType: ChartType;
  styleControls: ControlDescriptor[];
  motionControls: ControlDescriptor[];
  /** Reconstruct Framer Motion variants from flat params */
  buildVariants: (params: Record<string, number | string>) => Record<string, unknown>;
}

/** Reducer actions for playground state */
export type PlaygroundAction =
  | { type: 'SET_OVERRIDE'; key: string; value: string | number | boolean }
  | { type: 'RESET_ALL' }
  | { type: 'LOAD_OVERRIDES'; overrides: OverrideMap };

/** Full playground state */
export interface PlaygroundState {
  styleOverrides: OverrideMap;
  motionOverrides: OverrideMap;
}
