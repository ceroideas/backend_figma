import type { ExportRow } from '@core/types';
import { findStringColumn, numericColumns } from '@core/data';

export interface RadialLineDatum {
  month: string;
  value: number;
  angle: number;
}

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const TEMPERATURES = [2, 4, 8, 13, 18, 23, 26, 25, 20, 14, 8, 3];

export const radialLineData: RadialLineDatum[] = MONTHS.map((month, i) => ({
  month,
  value: TEMPERATURES[i],
  angle: i * (Math.PI / 6), // 30 degrees = pi/6 radians per month
}));

export const getMonth = (d: RadialLineDatum) => d.month;
export const getValue = (d: RadialLineDatum) => d.value;
export const getAngle = (d: RadialLineDatum) => d.angle;

export function toExportRows(): ExportRow[] {
  return radialLineData.map((d) => ({
    Month: d.month,
    'Temperature (C)': d.value,
  }));
}

export function fromExportRows(rows: ExportRow[]): RadialLineDatum[] {
  if (!rows.length) return [];
  const numCols = numericColumns(rows);
  const strCol = findStringColumn(rows);
  if (numCols.length < 2) return [];
  return rows.map(row => ({
    month: strCol ? String(row[strCol] ?? '') : '',
    value: Number(row[numCols[0]] ?? 0),
    angle: Number(row[numCols[1]] ?? 0),

  } as RadialLineDatum));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : radialLineData;
  return {
    radialLineData: data,
  };
}
