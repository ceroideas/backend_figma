/**
 * Re-export shim — all column detection and domain computation has moved to
 * @core/data/inference/. This file exists only for backward compatibility.
 */
export {
  isDataPointArray,
  findStringColumn,
  findNumericColumn,
  findColumn,
  findDateColumn,
  stringColumns,
  numericColumns,
  remainingNumericColumns,
  isDateColumn,
  isNumericColumn,
  analyzeColumns,
  analyzeColumns as analyzeRows,
  generateDates,
  computeNumericDomain,
  computeNumericDomainFromZero,
  computeCategoricalDomain,
} from '../data/inference';
export type { RowSchema } from '../data/inference';
export { parseDate } from '../data/dates';
