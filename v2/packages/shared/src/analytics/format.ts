/** Display format types for node values */
export type NodeDisplayFormat =
  | "currency"
  | "percent"
  | "integer"
  | "decimal"
  | "multiplier"
  | null
  | undefined;

/** Map of node name → display format */
export type NodeFormatMap = Record<string, NodeDisplayFormat>;

const deDE = "de-DE";

/**
 * Format a numeric value according to the node's display format.
 *
 * - `currency`   → €1.234,56
 * - `percent`    → 12,50%
 * - `integer`    → 1.234
 * - `decimal`    → 1.234,56
 * - `multiplier` → 2,50x
 * - `null`       → infer from unit string, fallback to €
 */
export function formatNodeValue(
  value: number,
  format?: NodeDisplayFormat,
  unit?: string | null
): string {
  const resolved = format ?? inferFormat(unit);

  switch (resolved) {
    case "currency":
      return `€${fmtDec(value, 2)}`;
    case "percent":
      return `${fmtDec(value, 2)}%`;
    case "integer":
      return fmtDec(value, 0);
    case "decimal":
      return fmtDec(value, 2);
    case "multiplier":
      return `${fmtDec(value, 2)}x`;
    default:
      return `€${fmtDec(value, 2)}`;
  }
}

/**
 * Compact formatter for tight spaces (e.g. tail anatomy, small badges).
 * Uses abbreviations for large numbers.
 */
export function formatNodeValueCompact(
  value: number,
  format?: NodeDisplayFormat,
  unit?: string | null
): string {
  const resolved = format ?? inferFormat(unit);
  const abs = Math.abs(value);

  let formatted: string;
  if (abs >= 1_000_000) {
    formatted = `${(value / 1_000_000).toLocaleString(deDE, { maximumFractionDigits: 1 })}M`;
  } else if (abs >= 1_000) {
    formatted = `${(value / 1_000).toLocaleString(deDE, { maximumFractionDigits: 1 })}k`;
  } else {
    formatted = fmtDec(value, resolved === "integer" ? 0 : 2);
  }

  switch (resolved) {
    case "currency":
      return `€${formatted}`;
    case "percent":
      return `${formatted}%`;
    case "multiplier":
      return `${formatted}x`;
    default:
      return formatted;
  }
}

/**
 * Returns the unit suffix/prefix for a given format (for axis labels etc.)
 */
export function getFormatLabel(format?: NodeDisplayFormat, unit?: string | null): string {
  const resolved = format ?? inferFormat(unit);
  switch (resolved) {
    case "currency": return "€";
    case "percent": return "%";
    case "multiplier": return "x";
    default: return unit ?? "";
  }
}

function fmtDec(v: number, decimals: number): string {
  return v.toLocaleString(deDE, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/**
 * Infer display format from the legacy free-text `unit` field.
 */
function inferFormat(unit?: string | null): NodeDisplayFormat {
  if (!unit) return null;
  const u = unit.trim().toLowerCase();
  if (u === "€" || u === "eur" || u === "euro" || u === "euros") return "currency";
  if (u === "%" || u === "percent" || u === "pct" || u === "percentage") return "percent";
  if (u === "x" || u === "multiple" || u === "multiplier") return "multiplier";
  if (u === "int" || u === "integer" || u === "count" || u === "units") return "integer";
  return null;
}
