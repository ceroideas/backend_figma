import type { ExportRow } from '@core/types';
import { findStringColumn, remainingNumericColumns, findColumn } from '@core/data';

export interface StateDatum {
  abbr: string;
  name: string;
  value: number;
  row: number;
  col: number;
}

/**
 * Hex cartogram layout for the United States.
 * Each state is positioned on a (row, col) grid that approximates the US shape.
 * Values represent unemployment rate (%).
 */
export const cartogramData: StateDatum[] = [
  // Row 0
  { abbr: 'ME', name: 'Maine', value: 3.8, row: 0, col: 10 },
  // Row 1
  { abbr: 'VT', name: 'Vermont', value: 2.6, row: 1, col: 9 },
  { abbr: 'NH', name: 'New Hampshire', value: 2.5, row: 1, col: 10 },
  // Row 2
  { abbr: 'WA', name: 'Washington', value: 4.8, row: 2, col: 0 },
  { abbr: 'ID', name: 'Idaho', value: 3.1, row: 2, col: 1 },
  { abbr: 'MT', name: 'Montana', value: 3.5, row: 2, col: 2 },
  { abbr: 'ND', name: 'North Dakota', value: 2.7, row: 2, col: 3 },
  { abbr: 'MN', name: 'Minnesota', value: 3.2, row: 2, col: 4 },
  { abbr: 'WI', name: 'Wisconsin', value: 3.3, row: 2, col: 5 },
  { abbr: 'MI', name: 'Michigan', value: 5.2, row: 2, col: 6 },
  { abbr: 'NY', name: 'New York', value: 4.4, row: 2, col: 7 },
  { abbr: 'MA', name: 'Massachusetts', value: 3.7, row: 2, col: 8 },
  { abbr: 'RI', name: 'Rhode Island', value: 4.1, row: 2, col: 9 },
  { abbr: 'CT', name: 'Connecticut', value: 4.0, row: 2, col: 10 },
  // Row 3
  { abbr: 'OR', name: 'Oregon', value: 4.5, row: 3, col: 0 },
  { abbr: 'NV', name: 'Nevada', value: 5.5, row: 3, col: 1 },
  { abbr: 'WY', name: 'Wyoming', value: 3.6, row: 3, col: 2 },
  { abbr: 'SD', name: 'South Dakota', value: 2.9, row: 3, col: 3 },
  { abbr: 'IA', name: 'Iowa', value: 2.8, row: 3, col: 4 },
  { abbr: 'IL', name: 'Illinois', value: 4.7, row: 3, col: 5 },
  { abbr: 'IN', name: 'Indiana', value: 3.5, row: 3, col: 6 },
  { abbr: 'OH', name: 'Ohio', value: 4.3, row: 3, col: 7 },
  { abbr: 'PA', name: 'Pennsylvania', value: 4.6, row: 3, col: 8 },
  { abbr: 'NJ', name: 'New Jersey', value: 4.2, row: 3, col: 9 },
  // Row 4
  { abbr: 'CA', name: 'California', value: 5.3, row: 4, col: 0 },
  { abbr: 'UT', name: 'Utah', value: 2.9, row: 4, col: 1 },
  { abbr: 'CO', name: 'Colorado', value: 3.4, row: 4, col: 2 },
  { abbr: 'NE', name: 'Nebraska', value: 2.5, row: 4, col: 3 },
  { abbr: 'MO', name: 'Missouri', value: 3.8, row: 4, col: 4 },
  { abbr: 'KY', name: 'Kentucky', value: 4.4, row: 4, col: 5 },
  { abbr: 'WV', name: 'West Virginia', value: 5.8, row: 4, col: 6 },
  { abbr: 'VA', name: 'Virginia', value: 3.0, row: 4, col: 7 },
  { abbr: 'MD', name: 'Maryland', value: 3.9, row: 4, col: 8 },
  { abbr: 'DE', name: 'Delaware', value: 4.5, row: 4, col: 9 },
  // Row 5
  { abbr: 'AZ', name: 'Arizona', value: 4.9, row: 5, col: 1 },
  { abbr: 'NM', name: 'New Mexico', value: 5.6, row: 5, col: 2 },
  { abbr: 'KS', name: 'Kansas', value: 3.2, row: 5, col: 3 },
  { abbr: 'AR', name: 'Arkansas', value: 3.7, row: 5, col: 4 },
  { abbr: 'TN', name: 'Tennessee', value: 3.6, row: 5, col: 5 },
  { abbr: 'NC', name: 'North Carolina', value: 4.0, row: 5, col: 6 },
  { abbr: 'SC', name: 'South Carolina', value: 3.9, row: 5, col: 7 },
  { abbr: 'DC', name: 'District of Columbia', value: 5.4, row: 5, col: 8 },
  // Row 6
  { abbr: 'OK', name: 'Oklahoma', value: 3.3, row: 6, col: 3 },
  { abbr: 'LA', name: 'Louisiana', value: 4.8, row: 6, col: 4 },
  { abbr: 'MS', name: 'Mississippi', value: 5.7, row: 6, col: 5 },
  { abbr: 'AL', name: 'Alabama', value: 3.4, row: 6, col: 6 },
  { abbr: 'GA', name: 'Georgia', value: 3.6, row: 6, col: 7 },
  // Row 7
  { abbr: 'HI', name: 'Hawaii', value: 3.3, row: 7, col: 0 },
  { abbr: 'TX', name: 'Texas', value: 4.1, row: 7, col: 3 },
  { abbr: 'FL', name: 'Florida', value: 3.4, row: 7, col: 7 },
  // Row 8
  { abbr: 'AK', name: 'Alaska', value: 6.3, row: 8, col: 0 },
];

export const valueDomain: [number, number] = [
  Math.min(...cartogramData.map((d) => d.value)),
  Math.max(...cartogramData.map((d) => d.value)),
];

export const maxRow = Math.max(...cartogramData.map((d) => d.row));
export const maxCol = Math.max(...cartogramData.map((d) => d.col));

export const getAbbr = (d: StateDatum) => d.abbr;
export const getName = (d: StateDatum) => d.name;
export const getValue = (d: StateDatum) => d.value;
export const getRow = (d: StateDatum) => d.row;
export const getCol = (d: StateDatum) => d.col;

export function toExportRows(): ExportRow[] {
  return cartogramData.map((d) => ({
    State: d.name,
    Abbreviation: d.abbr,
    'Unemployment Rate (%)': d.value,
  }));
}

export function fromExportRows(rows: ExportRow[]): StateDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['abbr', 'abbreviation']);
  if (!labelKey) return [];
  const numCols = remainingNumericColumns(rows, []);
  const nameKey = findStringColumn(rows, ['name', 'state']);
  return rows.map(row => ({
    abbr: String(row[labelKey] ?? ''),
    name: nameKey ? String(row[nameKey] ?? '') : String(row[labelKey] ?? ''),
    value: Number(row[numCols[0] ?? ''] ?? 0) || 0,
    row: Number(row[numCols[1] ?? ''] ?? 0) || 0,
    col: Number(row[numCols[2] ?? ''] ?? 0) || 0,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : cartogramData;
  return {
    cartogramData: data,
    valueDomain: [
      Math.min(...data.map((d) => d.value)),
      Math.max(...data.map((d) => d.value)),
    ] as [number, number],
    maxRow: Math.max(...data.map((d) => d.row)),
    maxCol: Math.max(...data.map((d) => d.col)),
  };
}
