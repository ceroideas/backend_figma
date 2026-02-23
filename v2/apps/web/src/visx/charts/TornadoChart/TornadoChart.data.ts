import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn, numericColumns } from '@core/data';

export interface TornadoDatum {
  variable: string;
  lowImpact: number;   // negative = NPV decrease from base
  highImpact: number;  // positive = NPV increase from base
}

/** NPV base case: $12.5M. Ranges show deviation from base. */
export const baseNPV = 12500;

export const tornadoData: TornadoDatum[] = [
  { variable: 'Discount Rate',     lowImpact: -3200, highImpact: 2800 },
  { variable: 'Revenue Growth',    lowImpact: -2600, highImpact: 3100 },
  { variable: 'COGS',              lowImpact: -2100, highImpact: 1900 },
  { variable: 'Capex',             lowImpact: -1800, highImpact: 1500 },
  { variable: 'Tax Rate',          lowImpact: -1400, highImpact: 1200 },
  { variable: 'Working Capital',   lowImpact: -1100, highImpact: 900 },
  { variable: 'Terminal Growth',   lowImpact: -950,  highImpact: 1050 },
  { variable: 'OpEx',              lowImpact: -800,  highImpact: 700 },
];

/** Sorted by total range (biggest impact first) */
export const sortedData = [...tornadoData].sort(
  (a, b) => (Math.abs(b.lowImpact) + b.highImpact) - (Math.abs(a.lowImpact) + a.highImpact),
);

export const getVariable = (d: TornadoDatum) => d.variable;
export const getLow = (d: TornadoDatum) => d.lowImpact;
export const getHigh = (d: TornadoDatum) => d.highImpact;
export const getTotalRange = (d: TornadoDatum) => Math.abs(d.lowImpact) + d.highImpact;

export const yDomain = sortedData.map(getVariable);

const allValues = sortedData.flatMap((d) => [d.lowImpact, d.highImpact]);
const absMax = Math.max(...allValues.map(Math.abs));
export const xDomain: [number, number] = [-absMax * 1.15, absMax * 1.15];

export function toExportRows(): ExportRow[] {
  return sortedData.map((d, i) => ({
    '#': i + 1,
    Variable: d.variable,
    'Low Impact ($K)': d.lowImpact,
    'High Impact ($K)': d.highImpact,
    'Total Range ($K)': getTotalRange(d),
    'Base NPV ($K)': baseNPV,
  }));
}

export function fromExportRows(rows: ExportRow[]): TornadoDatum[] {
  if (!rows.length) return [];
  const strCol = findStringColumn(rows, ['variable', 'category', 'label', 'name', 'factor']);
  const numCols = numericColumns(rows);
  const lowCol = findNumericColumn(rows, ['low', 'negative', 'min', 'lowimpact', 'low impact']);
  const highCol = findNumericColumn(rows, ['high', 'positive', 'max', 'highimpact', 'high impact']);
  const resolvedLow = lowCol ?? numCols[0] ?? null;
  const resolvedHigh = highCol ?? (numCols.length > 1 ? numCols[1] : numCols[0]) ?? null;

  return rows.map((row) => ({
    variable: strCol ? String(row[strCol]) : '',
    lowImpact: resolvedLow ? Number(row[resolvedLow]) || 0 : 0,
    highImpact: resolvedHigh ? Number(row[resolvedHigh]) || 0 : 0,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const raw = extRows ? fromExportRows(extRows) : sortedData;
  const data = [...raw].sort(
    (a, b) => (Math.abs(b.lowImpact) + b.highImpact) - (Math.abs(a.lowImpact) + a.highImpact),
  );
  const allVals = data.flatMap((d) => [d.lowImpact, d.highImpact]);
  const max = Math.max(...allVals.map(Math.abs));
  return {
    sortedData: data,
    yDomain: data.map(getVariable),
    xDomain: [-max * 1.15, max * 1.15] as [number, number],
  };
}
