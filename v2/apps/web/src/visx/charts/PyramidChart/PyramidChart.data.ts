import type { ExportRow } from '@core/types';
import { findStringColumn, numericColumns } from '@core/data';

export interface PyramidDatum {
  ageGroup: string;
  male: number;
  female: number;
}

export const pyramidData: PyramidDatum[] = [
  { ageGroup: '0-10', male: 4200, female: 4000 },
  { ageGroup: '11-20', male: 5100, female: 4900 },
  { ageGroup: '21-30', male: 6300, female: 6100 },
  { ageGroup: '31-40', male: 5800, female: 5600 },
  { ageGroup: '41-50', male: 5200, female: 5000 },
  { ageGroup: '51-60', male: 4500, female: 4400 },
  { ageGroup: '61-70', male: 3600, female: 3700 },
  { ageGroup: '71-80', male: 2400, female: 2600 },
];

export const getAgeGroup = (d: PyramidDatum) => d.ageGroup;
export const getMale = (d: PyramidDatum) => d.male;
export const getFemale = (d: PyramidDatum) => d.female;

export const yDomain = pyramidData.map(getAgeGroup);
export const xDomain = [
  0,
  Math.max(
    ...pyramidData.map(getMale),
    ...pyramidData.map(getFemale)
  ),
];

export function toExportRows(): ExportRow[] {
  return pyramidData.map((d) => ({
    'Age Group': d.ageGroup,
    Male: d.male,
    Female: d.female,
  }));
}

export function fromExportRows(rows: ExportRow[]): PyramidDatum[] {
  if (!rows.length) return [];
  const numCols = numericColumns(rows);
  const strCol = findStringColumn(rows);
  if (numCols.length < 2) return [];
  return rows.map(row => ({
    ageGroup: strCol ? String(row[strCol] ?? '') : '',
    male: Number(row[numCols[0]] ?? 0),
    female: Number(row[numCols[1]] ?? 0),

  } as PyramidDatum));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : pyramidData;
  return {
    pyramidData: data,
    yDomain: data.map(getAgeGroup),
    xDomain: [
  0,
  Math.max(
    ...data.map(getMale),
    ...data.map(getFemale)
  ),
],
  };
}
