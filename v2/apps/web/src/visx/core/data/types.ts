import type { ExportRow } from '../types/chart';

/* ── Field Roles ─────────────────────────────────────────────── */

export type FieldRole =
  | 'label' | 'value' | 'date' | 'series' | 'group' | 'parent'
  | 'source' | 'target' | 'x' | 'y' | 'size' | 'start' | 'end'
  | 'open' | 'high' | 'low' | 'close' | 'volume'
  | 'actual' | 'target_val' | 'progress' | 'lat' | 'lon'
  | 'id' | 'color' | 'custom';

/* ── Data Shape IDs ──────────────────────────────────────────── */

export type DataShapeId =
  | 'categorical'
  | 'timeseries'
  | 'ohlcv'
  | 'multi-series'
  | 'scatter'
  | 'paired'
  | 'multi-measure'
  | 'multi-dim'
  | 'hierarchical'
  | 'flow'
  | 'matrix'
  | 'temporal-range'
  | 'statistical'
  | 'geographic'
  | 'framework';

/* ── Field Schema ────────────────────────────────────────────── */

export interface FieldSchema {
  /** Internal key used in the parsed output (e.g. 'label') */
  name: string;
  /** Human-readable display name (e.g. 'Category') */
  label: string;
  /** Expected value type after coercion */
  type: 'string' | 'number' | 'date';
  /** Semantic purpose of this field */
  role: FieldRole;
  /** Whether this field must be mapped (default: true) */
  required?: boolean;
  /** Fallback value when source cell is empty */
  defaultValue?: string | number;
  /** Column name hints for auto-inference */
  aliases?: string[];
  /** Does this field produce legend entries? */
  isLegendEntry?: boolean;
  /** Which axis this field binds to (null = neither) */
  axisBinding?: 'x' | 'y' | null;
}

/* ── Data Shape Schema ───────────────────────────────────────── */

export interface DataShapeSchema {
  id: DataShapeId;
  label: string;
  description: string;
  fields: FieldSchema[];
  /** If true, extra numeric columns become dynamic series (multi-series, radar) */
  allowDynamicColumns?: boolean;
  /** Complex post-processing needed after coercion */
  postProcessor?: 'chord' | 'waterfall' | null;
  /** Minimum rows required for meaningful rendering */
  minRows?: number;
}

/* ── Column Mapping ──────────────────────────────────────────── */

/** Maps field.name -> source column key (null = unmapped) */
export interface ColumnMapping {
  [fieldName: string]: string | null;
}

/* ── Date Handling ───────────────────────────────────────────── */

export type DateFormatHint = 'auto' | 'iso' | 'us' | 'eu' | 'excel' | 'unix';

/* ── Domains ─────────────────────────────────────────────────── */

export interface NumericDomain {
  min: number;
  max: number;
  /** Padded range for chart rendering */
  padded: [number, number];
}

export interface CategoricalDomain {
  values: string[];
}

export interface DateDomain {
  min: Date;
  max: Date;
}

export type FieldDomain = NumericDomain | CategoricalDomain | DateDomain;

export interface DomainMap {
  [fieldName: string]: FieldDomain;
}

/* ── Legend ───────────────────────────────────────────────────── */

export type LegendType = 'series' | 'category' | 'gradient' | 'none';

export interface LegendEntry {
  key: string;
  label: string;
  color?: string;
}

export interface LegendInfo {
  type: LegendType;
  entries: LegendEntry[];
}

/* ── Warnings & Errors ───────────────────────────────────────── */

export interface DataWarning {
  field: string;
  message: string;
}

export interface ParseWarning extends DataWarning {
  row: number;
  rawValue: string | number;
}

export interface DataError {
  field: string;
  message: string;
}

/* ── Parse Result ────────────────────────────────────────────── */

export type ParseResult<T extends Record<string, unknown> = Record<string, unknown>> =
  | { ok: true; data: ParsedData<T> }
  | { ok: false; errors: DataError[] };

export interface ParsedData<T extends Record<string, unknown> = Record<string, unknown>> {
  rows: T[];
  domains: DomainMap;
  legend: LegendInfo;
  warnings: ParseWarning[];
  mapping: ColumnMapping;
  schema: DataShapeSchema;
  /** For multi-series: which columns became dynamic series */
  dynamicKeys?: string[];
}

/* ── Parse Options ───────────────────────────────────────────── */

export interface ParseOptions {
  dateFormat?: DateFormatHint;
  /** Pad numeric domains from zero (default: false) */
  domainFromZero?: boolean;
  /** Domain padding percentage (default: 0.05) */
  domainPadding?: number;
}

/* ── Suggestion Engine Types ─────────────────────────────────── */

export interface FieldSuggestion {
  column: string;
  confidence: number;
  reason: string;
}

export interface MappingSuggestion {
  mapping: ColumnMapping;
  confidence: number;
  fieldDetails: Record<string, FieldSuggestion>;
}

/* ── Hook Types ──────────────────────────────────────────────── */

export interface UseChartDataOptions {
  shape?: DataShapeId;
  externalData?: ExportRow[];
  mapping?: ColumnMapping;
  transforms?: import('./transforms/types').TransformStep[];
  dateFormat?: DateFormatHint;
  domainFromZero?: boolean;
  domainPadding?: number;
}

export interface UseChartDataResult {
  data: ParsedData | null;
  errors: DataError[];
  warnings: DataWarning[];
  /** The mapping that was used (explicit or suggested). */
  mapping: ColumnMapping;
  /** Schema fields that couldn't be matched to any column. */
  unmappedFields: string[];
  /** Data columns not consumed by any schema field. */
  unmappedColumns: string[];
  /** @deprecated Use mapping instead. */
  suggestedMapping: ColumnMapping | null;
  /** @deprecated Always 0 — confidence scores have been removed. */
  suggestedConfidence: number;
}
