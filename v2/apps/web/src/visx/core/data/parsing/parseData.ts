import type {
  ExportRow,
} from '../../types/chart';
import type {
  DataShapeSchema,
  ColumnMapping,
  ParseResult,
  ParsedData,
  ParseOptions,
  DataError,
  ParseWarning,
  DomainMap,
  NumericDomain,
  CategoricalDomain,
  DateDomain,
  LegendInfo,
  LegendEntry,
  DateFormatHint,
} from '../types';
import { getSchema } from './schemas';
import { postProcess } from './postprocess';
import { parseDate as parseDateShared, cleanNumericString } from '../dates';

/* ── Coercion Helpers ────────────────────────────────────────── */

function coerceNumber(raw: string | number): { value: number; ok: boolean } {
  if (typeof raw === 'number') return { value: raw, ok: !isNaN(raw) };
  const str = cleanNumericString(String(raw));
  const n = Number(str);
  return { value: isNaN(n) ? 0 : n, ok: !isNaN(n) && str !== '' };
}

function coerceDate(raw: string | number, hint: DateFormatHint = 'auto'): { value: Date; ok: boolean } {
  const d = parseDateShared(raw, hint);
  if (d) return { value: d, ok: true };
  return { value: new Date(NaN), ok: false };
}

function coerceString(raw: string | number): string {
  return String(raw);
}

/* ── Domain Computation ──────────────────────────────────────── */

function computeNumericDomain(
  values: number[],
  fromZero: boolean,
  padding: number,
): NumericDomain {
  if (values.length === 0) return { min: 0, max: 1, padded: [0, 1] };
  const min = values.reduce((a, b) => Math.min(a, b), Infinity);
  const max = values.reduce((a, b) => Math.max(a, b), -Infinity);
  const range = max - min || 1;

  // Fixed: handle all-negative and mixed data correctly when fromZero
  const lo = fromZero ? Math.min(0, min) : min - range * padding;
  const hi = fromZero ? Math.max(0, max) + range * padding : max + range * padding;
  return { min, max, padded: [lo, hi] };
}

function computeDateDomain(values: Date[]): DateDomain {
  const valid = values.filter(d => !isNaN(d.getTime()));
  if (valid.length === 0) return { min: new Date(), max: new Date() };
  const times = valid.map(d => d.getTime());
  return {
    min: new Date(times.reduce((a, b) => Math.min(a, b), Infinity)),
    max: new Date(times.reduce((a, b) => Math.max(a, b), -Infinity)),
  };
}

function computeCategoricalDomain(values: string[]): CategoricalDomain {
  const seen = new Set<string>();
  const ordered: string[] = [];
  for (const v of values) {
    if (!seen.has(v)) {
      seen.add(v);
      ordered.push(v);
    }
  }
  return { values: ordered };
}

/* ── Legend Extraction ───────────────────────────────────────── */

function extractLegend(
  schema: DataShapeSchema,
  rows: Record<string, unknown>[],
  dynamicKeys?: string[],
): LegendInfo {
  if (dynamicKeys && dynamicKeys.length > 0) {
    return {
      type: 'series',
      entries: dynamicKeys.map(k => ({ key: k, label: k })),
    };
  }

  const legendField = schema.fields.find(f => f.isLegendEntry);
  if (legendField && rows.length > 0) {
    const seen = new Set<string>();
    const entries: LegendEntry[] = [];
    for (const row of rows) {
      const val = String(row[legendField.name] ?? '');
      if (val && !seen.has(val)) {
        seen.add(val);
        entries.push({ key: val, label: val });
      }
    }
    if (entries.length > 0) {
      return { type: 'category', entries };
    }
  }

  return { type: 'none', entries: [] };
}

/* ── Main parseData Function ─────────────────────────────────── */

export function parseData<T extends Record<string, unknown> = Record<string, unknown>>(
  rows: ExportRow[],
  schemaOrId: DataShapeSchema | string,
  mapping: ColumnMapping,
  options: ParseOptions = {},
): ParseResult<T> {
  const {
    dateFormat = 'auto',
    domainFromZero = false,
    domainPadding = 0.05,
  } = options;

  const schema = typeof schemaOrId === 'string' ? getSchema(schemaOrId) : schemaOrId;
  if (!schema) {
    return { ok: false, errors: [{ field: '', message: `Unknown schema: ${schemaOrId}` }] };
  }

  /* ── Phase 1: Validate Mapping ─────────────────────────────── */

  const errors: DataError[] = [];
  const requiredFields = schema.fields.filter(f => f.required !== false);

  for (const field of requiredFields) {
    const col = mapping[field.name];
    if (!col) {
      errors.push({
        field: field.name,
        message: `Required field "${field.label}" is not mapped to any column`,
      });
    } else if (rows.length > 0 && !(col in rows[0])) {
      errors.push({
        field: field.name,
        message: `Mapped column "${col}" not found in data`,
      });
    }
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  /* ── Phase 2: Identify Dynamic Columns ─────────────────────── */

  let dynamicKeys: string[] | undefined;

  if (schema.allowDynamicColumns && rows.length > 0) {
    const mappedCols = new Set(
      Object.values(mapping).filter((v): v is string => v !== null),
    );
    const allKeys = Object.keys(rows[0]);
    dynamicKeys = allKeys.filter(k => {
      if (mappedCols.has(k)) return false;
      const v = rows[0][k];
      return typeof v === 'number' || (typeof v === 'string' && !isNaN(Number(v)) && v.trim() !== '');
    });
  }

  /* ── Phase 3: Coerce Values ────────────────────────────────── */

  const warnings: ParseWarning[] = [];
  const fieldValues: Record<string, unknown[]> = {};

  for (const field of schema.fields) {
    fieldValues[field.name] = [];
  }
  if (dynamicKeys) {
    for (const k of dynamicKeys) {
      fieldValues[k] = [];
    }
  }

  const parsedRows: Record<string, unknown>[] = rows.map((row, rowIdx) => {
    const parsed: Record<string, unknown> = {};

    for (const field of schema.fields) {
      const col = mapping[field.name];

      if (!col) {
        parsed[field.name] = field.defaultValue ?? (field.type === 'number' ? 0 : '');
        fieldValues[field.name].push(parsed[field.name]);
        continue;
      }

      const raw = row[col];

      if (raw === undefined || raw === null || raw === '') {
        parsed[field.name] = field.defaultValue ?? (field.type === 'number' ? 0 : '');
        warnings.push({
          field: field.name,
          row: rowIdx,
          message: `Empty value, using default`,
          rawValue: raw ?? '',
        });
        fieldValues[field.name].push(parsed[field.name]);
        continue;
      }

      switch (field.type) {
        case 'number': {
          const { value, ok } = coerceNumber(raw);
          parsed[field.name] = value;
          if (!ok) {
            warnings.push({
              field: field.name,
              row: rowIdx,
              message: `Could not parse "${raw}" as number`,
              rawValue: raw,
            });
          }
          fieldValues[field.name].push(value);
          break;
        }
        case 'date': {
          const { value, ok } = coerceDate(raw, dateFormat);
          parsed[field.name] = value;
          if (!ok) {
            warnings.push({
              field: field.name,
              row: rowIdx,
              message: `Could not parse "${raw}" as date`,
              rawValue: raw,
            });
          }
          fieldValues[field.name].push(value);
          break;
        }
        case 'string':
        default: {
          const value = coerceString(raw);
          parsed[field.name] = value;
          fieldValues[field.name].push(value);
          break;
        }
      }
    }

    if (dynamicKeys) {
      for (const k of dynamicKeys) {
        const raw = row[k];
        const { value } = coerceNumber(raw ?? 0);
        parsed[k] = value;
        fieldValues[k].push(value);
      }
    }

    return parsed;
  });

  /* ── Phase 4: Compute Domains ──────────────────────────────── */

  const domains: DomainMap = {};

  for (const field of schema.fields) {
    const vals = fieldValues[field.name];
    if (!vals || vals.length === 0) continue;

    switch (field.type) {
      case 'number':
        domains[field.name] = computeNumericDomain(
          vals as number[],
          domainFromZero,
          domainPadding,
        );
        break;
      case 'date':
        domains[field.name] = computeDateDomain(vals as Date[]);
        break;
      case 'string':
        domains[field.name] = computeCategoricalDomain(vals as string[]);
        break;
    }
  }

  if (dynamicKeys) {
    const allDynamicValues: number[] = [];
    for (const k of dynamicKeys) {
      const vals = fieldValues[k] as number[];
      allDynamicValues.push(...vals);
    }
    if (allDynamicValues.length > 0) {
      domains['_dynamic'] = computeNumericDomain(
        allDynamicValues,
        domainFromZero,
        domainPadding,
      );
    }
  }

  /* ── Phase 5: Post-Process ─────────────────────────────────── */

  const processed = schema.postProcessor
    ? postProcess(schema.postProcessor, parsedRows, schema, dynamicKeys)
    : { rows: parsedRows };

  /* ── Phase 6: Extract Legend ───────────────────────────────── */

  const legend = extractLegend(schema, processed.rows, dynamicKeys);

  /* ── Return ────────────────────────────────────────────────── */

  const result: ParsedData<T> = {
    rows: processed.rows as T[],
    domains,
    legend,
    warnings,
    mapping,
    schema,
    dynamicKeys,
  };

  return { ok: true, data: result };
}
