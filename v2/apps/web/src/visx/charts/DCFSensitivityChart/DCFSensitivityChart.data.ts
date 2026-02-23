import type { ExportRow } from '@core/types';
import { findStringColumn, remainingNumericColumns, findColumn } from '@core/data';

export interface DCFCellDatum {
  wacc: string;
  growthRate: string;
  waccIndex: number;
  growthIndex: number;
  value: number;
  isBaseCase: boolean;
}

export const waccRates = ['7.0%', '8.0%', '9.0%', '10.0%', '11.0%'];
export const growthRates = ['1.0%', '1.5%', '2.0%', '2.5%', '3.0%'];

const valuationGrid: number[][] = [
  [18.2, 15.6, 13.8, 12.4, 11.3],
  [20.1, 17.0, 14.9, 13.3, 12.1],
  [22.5, 18.7, 16.2, 14.4, 12.9],
  [25.8, 21.0, 17.9, 15.7, 13.9],
  [30.4, 24.0, 20.0, 17.3, 15.2],
];

const baseCaseWacc = 2; // 9.0%
const baseCaseGrowth = 2; // 2.0%

export const dcfData: DCFCellDatum[] = valuationGrid.flatMap(
  (row, growthIndex) =>
    row.map((value, waccIndex) => ({
      wacc: waccRates[waccIndex],
      growthRate: growthRates[growthIndex],
      waccIndex,
      growthIndex,
      value,
      isBaseCase: waccIndex === baseCaseWacc && growthIndex === baseCaseGrowth,
    })),
);

export const maxValue = Math.max(...dcfData.map((d) => d.value));
export const minValue = Math.min(...dcfData.map((d) => d.value));

export function toExportRows(): ExportRow[] {
  return dcfData.map((d) => ({
    WACC: d.wacc,
    'Terminal Growth': d.growthRate,
    'Enterprise Value ($B)': d.value,
    'Base Case': d.isBaseCase ? 'Yes' : '',
  }));
}

export function fromExportRows(rows: ExportRow[]): DCFCellDatum[] {
  if (!rows.length) return [];
  const waccKey = findStringColumn(rows, ['wacc']);
  const growthKey = findStringColumn(rows, ['growth', 'terminal growth', 'growthrate']);
  const baseCaseKey = findStringColumn(rows, ['base case', 'basecase']);
  if (!waccKey) return [];
  const numCols = remainingNumericColumns(rows, []);
  return rows.map((row, i) => ({
    wacc: String(row[waccKey] ?? ''),
    growthRate: growthKey ? String(row[growthKey] ?? '') : '',
    waccIndex: Number(row[numCols[0] ?? ''] ?? 0) || 0,
    growthIndex: Number(row[numCols[1] ?? ''] ?? 0) || 0,
    value: numCols.length > 0 ? Number(row[numCols[0] ?? ''] ?? 0) || 0 : 0,
    isBaseCase: baseCaseKey ? String(row[baseCaseKey] ?? '').toLowerCase() === 'yes' : false,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : dcfData;
  return {
    dcfData: data,
    maxValue: Math.max(...data.map((d) => d.value)),
    minValue: Math.min(...data.map((d) => d.value)),
  };
}
