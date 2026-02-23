import type { ExportRow } from '@core/types';
import { findStringColumn, numericColumns } from '@core/data';

export interface ButterflyDatum {
  ageGroup: string;
  male: number;
  female: number;
}

export const butterflyData: ButterflyDatum[] = [
  { ageGroup: '0-9', male: 3200, female: 3050 },
  { ageGroup: '10-19', male: 3500, female: 3350 },
  { ageGroup: '20-29', male: 4100, female: 4250 },
  { ageGroup: '30-39', male: 4400, female: 4500 },
  { ageGroup: '40-49', male: 3900, female: 3800 },
  { ageGroup: '50-59', male: 3100, female: 3250 },
  { ageGroup: '60-69', male: 2400, female: 2650 },
  { ageGroup: '70+', male: 1600, female: 1950 },
];

export const getAgeGroup = (d: ButterflyDatum) => d.ageGroup;
export const getMale = (d: ButterflyDatum) => d.male;
export const getFemale = (d: ButterflyDatum) => d.female;

const maxValue = Math.max(
  ...butterflyData.map(getMale),
  ...butterflyData.map(getFemale),
);

export const yDomain = butterflyData.map(getAgeGroup);
export const xDomain = [0, Math.ceil(maxValue * 1.1)];

export function toExportRows(): ExportRow[] {
  return butterflyData.map((d) => ({
    'Age Group': d.ageGroup,
    Male: d.male,
    Female: d.female,
  }));
}

export function fromExportRows(rows: ExportRow[]): ButterflyDatum[] {
  if (!rows.length) return [];
  const numCols = numericColumns(rows);
  const strCol = findStringColumn(rows);
  if (numCols.length < 2) return [];
  return rows.map(row => ({
    ageGroup: strCol ? String(row[strCol] ?? '') : '',
    male: Number(row[numCols[0]] ?? 0),
    female: Number(row[numCols[1]] ?? 0),

  } as ButterflyDatum));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : butterflyData;
  const maxValue = Math.max(
  ...data.map(getMale),
  ...data.map(getFemale),
);
  return {
    butterflyData: data,
    yDomain: data.map(getAgeGroup),
    xDomain: [0, Math.ceil(maxValue * 1.1)],
  };
}
