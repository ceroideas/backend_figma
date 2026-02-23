export interface RowChange {
  row: Record<string, unknown>;
  changes: Record<string, { old: unknown; new: unknown }>;
}

export interface DiffResult {
  modified: RowChange[];
  added: Record<string, unknown>[];
  deleted: Record<string, unknown>[];
  unchanged: number;
}

function getPkKey(row: Record<string, unknown>, pkColumns: string[]): string {
  return pkColumns.map((pk) => String(row[pk] ?? '')).join('::');
}

function normalizeValue(v: unknown): string {
  if (v == null) return '';
  if (typeof v === 'object') return JSON.stringify(v);
  return String(v);
}

export function computeDiff(
  currentRows: Record<string, unknown>[],
  uploadedRows: Record<string, unknown>[],
  pkColumns: string[],
): DiffResult {
  const currentMap = new Map<string, Record<string, unknown>>();
  for (const row of currentRows) {
    currentMap.set(getPkKey(row, pkColumns), row);
  }

  const modified: RowChange[] = [];
  const added: Record<string, unknown>[] = [];
  const matchedKeys = new Set<string>();
  let unchanged = 0;

  for (const uploaded of uploadedRows) {
    const key = getPkKey(uploaded, pkColumns);
    const current = currentMap.get(key);

    if (!current) {
      added.push(uploaded);
      continue;
    }

    matchedKeys.add(key);

    // Compare all columns
    const changes: Record<string, { old: unknown; new: unknown }> = {};
    const allKeys = new Set([...Object.keys(current), ...Object.keys(uploaded)]);

    for (const col of allKeys) {
      if (pkColumns.includes(col)) continue;
      const oldVal = normalizeValue(current[col]);
      const newVal = normalizeValue(uploaded[col]);
      if (oldVal !== newVal) {
        changes[col] = { old: current[col], new: uploaded[col] };
      }
    }

    if (Object.keys(changes).length > 0) {
      modified.push({ row: uploaded, changes });
    } else {
      unchanged++;
    }
  }

  // Rows in current but not in uploaded = deleted
  const deleted: Record<string, unknown>[] = [];
  for (const row of currentRows) {
    const key = getPkKey(row, pkColumns);
    if (!matchedKeys.has(key) && !added.some((a) => getPkKey(a, pkColumns) === key)) {
      // Only mark as deleted if key wasn't in uploaded at all
      const uploadedHasKey = uploadedRows.some((u) => getPkKey(u, pkColumns) === key);
      if (!uploadedHasKey) {
        deleted.push(row);
      }
    }
  }

  return { modified, added, deleted, unchanged };
}
