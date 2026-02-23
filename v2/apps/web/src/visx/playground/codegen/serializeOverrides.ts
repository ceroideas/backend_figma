import type { OverrideMap } from '../playground.types';

/**
 * Serialize a flat override map into a formatted JS object string.
 */
export function serializeOverrides(overrides: OverrideMap, indent: number = 2): string {
  if (Object.keys(overrides).length === 0) return '{}';

  // Group by top-level key
  const nested: Record<string, Record<string, string | number | boolean> | string | number | boolean> = {};

  for (const [key, value] of Object.entries(overrides)) {
    const parts = key.split('.');
    if (parts.length === 1) {
      nested[parts[0]] = value;
    } else {
      const [top, ...rest] = parts;
      if (typeof nested[top] !== 'object' || nested[top] === null) {
        nested[top] = {} as Record<string, string | number | boolean>;
      }
      (nested[top] as Record<string, string | number | boolean>)[rest.join('.')] = value;
    }
  }

  const pad = ' '.repeat(indent);
  const lines: string[] = ['{'];

  for (const [key, value] of Object.entries(nested)) {
    if (typeof value === 'object' && value !== null) {
      lines.push(`${pad}${key}: {`);
      for (const [subKey, subValue] of Object.entries(value)) {
        lines.push(`${pad}${pad}${subKey}: ${formatValue(subValue)},`);
      }
      lines.push(`${pad}},`);
    } else {
      lines.push(`${pad}${key}: ${formatValue(value)},`);
    }
  }

  lines.push('}');
  return lines.join('\n');
}

function formatValue(value: string | number | boolean): string {
  if (typeof value === 'string') return `'${value}'`;
  return String(value);
}
