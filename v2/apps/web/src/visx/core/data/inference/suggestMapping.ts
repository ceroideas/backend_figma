/**
 * Schema-to-column mapping — deterministic, no confidence floats.
 * Returns exact matches + unmapped lists instead of heuristic scores.
 */

import type { ExportRow } from '../../types/chart';
import type {
  DataShapeSchema,
  ColumnMapping,
  FieldSchema,
} from '../types';
import { getSchema } from '../parsing/schemas';

/* ── Result type ─────────────────────────────────────────────── */

export interface MappingResult {
  /** Only contains matched fields (field.name → column key). */
  mapping: ColumnMapping;
  /** Schema fields that couldn't be matched to any column. */
  unmappedFields: string[];
  /** Data columns not consumed by any schema field. */
  unmappedColumns: string[];
}

/* ── Matching ────────────────────────────────────────────────── */

function matchField(
  field: FieldSchema,
  keys: string[],
  claimed: Set<string>,
): string | null {
  const aliases = [field.name, ...(field.aliases ?? [])];
  const lowerAliases = aliases.map(a => a.toLowerCase());

  // Exact case-insensitive alias match only — no substring, no positional fallback
  for (const key of keys) {
    if (claimed.has(key)) continue;
    const kl = key.toLowerCase();
    if (lowerAliases.includes(kl)) {
      return key;
    }
  }

  return null;
}

/* ── Public API ──────────────────────────────────────────────── */

export function suggestMapping(
  rows: ExportRow[],
  schemaOrId: DataShapeSchema | string,
): MappingResult {
  const schema = typeof schemaOrId === 'string' ? getSchema(schemaOrId) : schemaOrId;

  if (!schema || rows.length === 0) {
    return { mapping: {}, unmappedFields: [], unmappedColumns: [] };
  }

  const keys = Object.keys(rows[0]);
  const claimed = new Set<string>();
  const mapping: ColumnMapping = {};
  const unmappedFields: string[] = [];

  // Match required fields first, then optional
  const sortedFields = [...schema.fields].sort((a, b) => {
    const aReq = a.required !== false ? 0 : 1;
    const bReq = b.required !== false ? 0 : 1;
    return aReq - bReq;
  });

  for (const field of sortedFields) {
    const matched = matchField(field, keys, claimed);

    if (matched) {
      mapping[field.name] = matched;
      claimed.add(matched);
    } else if (field.required !== false) {
      mapping[field.name] = null;
      unmappedFields.push(field.name);
    } else {
      mapping[field.name] = null;
    }
  }

  const unmappedColumns = keys.filter(k => !claimed.has(k));

  return { mapping, unmappedFields, unmappedColumns };
}
