/**
 * All transform type definitions — the discriminated union for the pipeline.
 */

export type AggFn = 'sum' | 'count' | 'avg' | 'min' | 'max' | 'median' | 'first' | 'last';

export interface GroupBySpec {
  keys: string[];
  aggregations: Record<string, AggFn>;
}

export interface PivotSpec {
  rowKey: string;
  colKey: string;
  valueKey: string;
  aggFn?: AggFn;
}

export interface UnpivotSpec {
  idColumns: string[];
  nameColumn?: string;
  valueColumn?: string;
}

export interface SortSpec {
  key: string;
  direction: 'asc' | 'desc';
}

export interface FilterSpec {
  key: string;
  op: 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte' | 'contains' | 'in' | 'notNull';
  value: unknown;
}

export interface CalculatedColumnSpec {
  name: string;
  fn: (row: Record<string, unknown>, index: number, all: Record<string, unknown>[]) => unknown;
}

export interface WindowSpec {
  key: string;
  fn: 'cumsum' | 'pctOfTotal' | 'movingAvg' | 'rank' | 'normalize';
  outputKey: string;
  windowSize?: number;
  partitionBy?: string;
}

export interface TopNSpec {
  key: string;
  n: number;
  direction: 'top' | 'bottom';
  groupBy?: string;
}

export interface FillGapsSpec {
  dateKey: string;
  valueKeys: string[];
  method: 'zero' | 'interpolate' | 'forward';
}

export interface BinSpec {
  key: string;
  bins: number;
  outputKey: string;
}

export type TransformStep =
  | { type: 'groupBy'; spec: GroupBySpec }
  | { type: 'pivot'; spec: PivotSpec }
  | { type: 'unpivot'; spec: UnpivotSpec }
  | { type: 'sort'; spec: SortSpec[] }
  | { type: 'filter'; spec: FilterSpec[] }
  | { type: 'calculate'; spec: CalculatedColumnSpec[] }
  | { type: 'window'; spec: WindowSpec[] }
  | { type: 'topN'; spec: TopNSpec }
  | { type: 'fillGaps'; spec: FillGapsSpec }
  | { type: 'bin'; spec: BinSpec };

export interface TransformPipeline {
  steps: TransformStep[];
}
