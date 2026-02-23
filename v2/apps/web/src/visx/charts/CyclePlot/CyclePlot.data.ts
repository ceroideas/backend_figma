import type { ExportRow } from '@core/types';
import { findStringColumn, numericColumns } from '@core/data';

export interface CycleDatum {
  month: string;
  year: number;
  value: number;
}

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const years = [2022, 2023, 2024];

export const cycleData: CycleDatum[] = [
  // 2022
  { month: 'Jan', year: 2022, value: 120 },
  { month: 'Feb', year: 2022, value: 115 },
  { month: 'Mar', year: 2022, value: 135 },
  { month: 'Apr', year: 2022, value: 150 },
  { month: 'May', year: 2022, value: 165 },
  { month: 'Jun', year: 2022, value: 180 },
  { month: 'Jul', year: 2022, value: 190 },
  { month: 'Aug', year: 2022, value: 185 },
  { month: 'Sep', year: 2022, value: 160 },
  { month: 'Oct', year: 2022, value: 145 },
  { month: 'Nov', year: 2022, value: 130 },
  { month: 'Dec', year: 2022, value: 140 },
  // 2023
  { month: 'Jan', year: 2023, value: 130 },
  { month: 'Feb', year: 2023, value: 125 },
  { month: 'Mar', year: 2023, value: 148 },
  { month: 'Apr', year: 2023, value: 162 },
  { month: 'May', year: 2023, value: 178 },
  { month: 'Jun', year: 2023, value: 195 },
  { month: 'Jul', year: 2023, value: 205 },
  { month: 'Aug', year: 2023, value: 198 },
  { month: 'Sep', year: 2023, value: 172 },
  { month: 'Oct', year: 2023, value: 155 },
  { month: 'Nov', year: 2023, value: 142 },
  { month: 'Dec', year: 2023, value: 155 },
  // 2024
  { month: 'Jan', year: 2024, value: 142 },
  { month: 'Feb', year: 2024, value: 138 },
  { month: 'Mar', year: 2024, value: 160 },
  { month: 'Apr', year: 2024, value: 175 },
  { month: 'May', year: 2024, value: 192 },
  { month: 'Jun', year: 2024, value: 210 },
  { month: 'Jul', year: 2024, value: 220 },
  { month: 'Aug', year: 2024, value: 212 },
  { month: 'Sep', year: 2024, value: 185 },
  { month: 'Oct', year: 2024, value: 168 },
  { month: 'Nov', year: 2024, value: 152 },
  { month: 'Dec', year: 2024, value: 165 },
];

export const allMonths = months;
export const allYears = years;

export const getMonth = (d: CycleDatum) => d.month;
export const getYear = (d: CycleDatum) => d.year;
export const getValue = (d: CycleDatum) => d.value;

export function getMonthAverage(month: string): number {
  const monthData = cycleData.filter((d) => d.month === month);
  return monthData.reduce((sum, d) => sum + d.value, 0) / monthData.length;
}

export function getYearData(year: number): CycleDatum[] {
  return cycleData.filter((d) => d.year === year);
}

export const yDomain: [number, number] = [80, 240];

export function toExportRows(): ExportRow[] {
  return cycleData.map((d) => ({
    Month: d.month,
    Year: d.year,
    Value: d.value,
    'Month Average': Math.round(getMonthAverage(d.month)),
  }));
}

export function fromExportRows(rows: ExportRow[]): CycleDatum[] {
  if (!rows.length) return [];
  const numCols = numericColumns(rows);
  const strCol = findStringColumn(rows);
  if (numCols.length < 2) return [];
  return rows.map(row => ({
    month: strCol ? String(row[strCol] ?? '') : '',
    year: Number(row[numCols[0]] ?? 0),
    value: Number(row[numCols[1]] ?? 0),

  } as CycleDatum));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : cycleData;
  const resolvedMonths = [...new Set(data.map((d) => d.month))];
  const resolvedYears = [...new Set(data.map((d) => d.year))].sort((a, b) => a - b);
  const values = data.map((d) => d.value);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const pad = (maxVal - minVal) * 0.15;
  const resolvedYDomain: [number, number] = [
    Math.floor(minVal - pad),
    Math.ceil(maxVal + pad),
  ];
  return {
    cycleData: data,
    allMonths: resolvedMonths,
    allYears: resolvedYears,
    yDomain: resolvedYDomain,
  };
}
