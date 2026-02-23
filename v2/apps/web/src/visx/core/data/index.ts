// ── Dates (single source of truth for date parsing + patterns) ──
export {
  DATE_PATTERNS,
  NUMERIC_CLEAN,
  cleanNumericString,
  parseDate,
  resolveYear,
  isDateValue,
  detectGranularity,
} from './dates/index';
export type { TimeGranularity } from './dates/index';

// ── Inference (column detection + domain computation + mapping) ──
export {
  isNumericColumn,
  isDateColumn,
  findColumn,
  findStringColumn,
  findNumericColumn,
  findDateColumn,
  stringColumns,
  numericColumns,
  remainingNumericColumns,
  isDataPointArray,
  analyzeColumns,
  analyzeRows,
  generateDates,
  computeNumericDomain,
  computeNumericDomainFromZero,
  computeCategoricalDomain,
  suggestMapping,
} from './inference/index';
export type { RowSchema, MappingResult } from './inference/index';

// ── Profiling ──
export { profileColumns, profileColumn } from './profiling/index';
export type { ColumnProfile } from './profiling/index';

// ── Parsing (schemas + parseData + postprocess) ──
export { parseData } from './parsing/index';
export { schemas, getSchema, DATA_SCHEMAS } from './parsing/index';
export { postProcess } from './parsing/index';

// ── Transforms ──
export {
  groupBy,
  pivot,
  unpivot,
  sortRows,
  filterRows,
  addCalculatedColumns,
  addWindowColumns,
  topN,
  binColumn,
  fillGaps,
  fillTimeGaps,
  applyTransform,
  applyPipeline,
  PRESETS,
} from './transforms/index';
export type {
  AggFn,
  GroupBySpec,
  PivotSpec,
  UnpivotSpec,
  SortSpec,
  FilterSpec,
  CalculatedColumnSpec,
  WindowSpec,
  TopNSpec,
  FillGapsSpec,
  BinSpec,
  TransformStep,
  TransformPipeline,
} from './transforms/index';

// ── React hook ──
export { useChartData } from './useChartData';

// ── Types ──
export type {
  FieldRole,
  DataShapeId,
  FieldSchema,
  DataShapeSchema,
  ColumnMapping,
  DateFormatHint,
  NumericDomain,
  CategoricalDomain,
  DateDomain,
  FieldDomain,
  DomainMap,
  LegendType,
  LegendEntry,
  LegendInfo,
  DataWarning,
  ParseWarning,
  DataError,
  ParseResult,
  ParsedData,
  ParseOptions,
  FieldSuggestion,
  MappingSuggestion,
  UseChartDataOptions,
  UseChartDataResult,
} from './types';
