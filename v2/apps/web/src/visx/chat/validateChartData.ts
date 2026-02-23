/**
 * Lightweight validation for externalData before passing to chart components.
 * Uses analyzeColumns() from @core/data to check shape compatibility.
 * Does NOT block rendering — returns feedback for the UI.
 */

import { analyzeColumns } from '@core/data';

export interface ValidationResult {
  valid: boolean;
  warnings: string[];
  errors: string[];
  rowCount: number;
  numericColCount: number;
  stringColCount: number;
}

export function validateChartData(
  data: unknown,
  chartId?: string,
): ValidationResult {
  const result: ValidationResult = {
    valid: false,
    warnings: [],
    errors: [],
    rowCount: 0,
    numericColCount: 0,
    stringColCount: 0,
  };

  // Check: is array
  if (!Array.isArray(data)) {
    result.errors.push('Data is not an array');
    return result;
  }

  // Check: non-empty
  if (data.length === 0) {
    result.errors.push('Data array is empty');
    return result;
  }

  // Check: rows are objects
  if (typeof data[0] !== 'object' || data[0] === null) {
    result.errors.push('Data rows must be objects');
    return result;
  }

  // Check: rows have keys
  const keys = Object.keys(data[0] as Record<string, unknown>);
  if (keys.length === 0) {
    result.errors.push('Data rows have no columns');
    return result;
  }

  result.rowCount = data.length;

  // Use existing column analysis
  try {
    const schema = analyzeColumns(data as Record<string, string | number>[]);

    result.numericColCount = schema.numericCols?.length ?? 0;
    result.stringColCount = (schema.labelCol ? 1 : 0) + (schema.dateCol ? 1 : 0);

    // Warn: no numeric columns
    if (result.numericColCount === 0) {
      result.warnings.push('No numeric columns found — chart may not display correctly');
    }

    // Warn: single row
    if (data.length === 1) {
      result.warnings.push('Only 1 row of data — some chart types need multiple rows');
    }

    // Warn: too many columns relative to rows (likely transposed data)
    if (keys.length > data.length * 3 && data.length < 5) {
      result.warnings.push('Data may be transposed — more columns than rows');
    }
  } catch {
    result.warnings.push('Column analysis failed — data may have unexpected structure');
  }

  // Valid if no errors
  result.valid = result.errors.length === 0;
  return result;
}
