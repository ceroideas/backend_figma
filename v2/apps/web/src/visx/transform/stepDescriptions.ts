/**
 * Metadata for each transform step type: label, description, icon, category.
 */

export type StepCategory = 'reshape' | 'filter' | 'enrich' | 'aggregate';

export interface StepTypeInfo {
  type: string;
  label: string;
  description: string;
  icon: string;
  category: StepCategory;
}

export const STEP_TYPE_INFO: StepTypeInfo[] = [
  // Aggregate
  { type: 'groupBy', label: 'Group By', description: 'Aggregate rows by one or more keys (sum, avg, count, etc.)', icon: 'Σ', category: 'aggregate' },
  { type: 'topN', label: 'Top N', description: 'Keep the top or bottom N rows by a numeric column', icon: '↕', category: 'aggregate' },

  // Reshape
  { type: 'pivot', label: 'Pivot', description: 'Reshape long data to wide — unique values become columns', icon: '⤡', category: 'reshape' },
  { type: 'unpivot', label: 'Unpivot', description: 'Reshape wide data to long — columns become rows', icon: '⤢', category: 'reshape' },
  { type: 'bin', label: 'Bin', description: 'Bucket a numeric column into equal-width bins', icon: '▊', category: 'reshape' },

  // Filter
  { type: 'sort', label: 'Sort', description: 'Order rows by one or more columns', icon: '↕', category: 'filter' },
  { type: 'filter', label: 'Filter', description: 'Keep rows matching conditions', icon: '⊘', category: 'filter' },

  // Enrich
  { type: 'window', label: 'Window', description: 'Add computed columns: running totals, moving averages, ranks', icon: '∿', category: 'enrich' },
  { type: 'fillGaps', label: 'Fill Gaps', description: 'Fill missing dates in a time series', icon: '⋯', category: 'enrich' },
];

export const CATEGORY_LABELS: Record<StepCategory, string> = {
  aggregate: 'Aggregate',
  reshape: 'Reshape',
  filter: 'Filter & Sort',
  enrich: 'Enrich',
};

export const CATEGORY_ORDER: StepCategory[] = ['aggregate', 'reshape', 'filter', 'enrich'];
