import type { ExportRow } from '@core/types';
import { findStringColumn, numericColumns } from '@core/data';

export interface MagicNumberDatum {
  quarter: string;
  netNewARR: number;     // in $M
  smSpend: number;       // in $M
  magicNumber: number;   // ARR / prior quarter S&M
}

// S&M spend for prior quarter used in magic number calculation
const priorSmSpend = [4.8, 5.1, 5.3, 5.6, 5.9, 6.2, 6.5, 6.8];

export const magicData: MagicNumberDatum[] = [
  { quarter: 'Q1 \'24', netNewARR: 3.2, smSpend: 5.1, magicNumber: 3.2 / priorSmSpend[0] },
  { quarter: 'Q2 \'24', netNewARR: 3.8, smSpend: 5.3, magicNumber: 3.8 / priorSmSpend[1] },
  { quarter: 'Q3 \'24', netNewARR: 4.5, smSpend: 5.6, magicNumber: 4.5 / priorSmSpend[2] },
  { quarter: 'Q4 \'24', netNewARR: 5.1, smSpend: 5.9, magicNumber: 5.1 / priorSmSpend[3] },
  { quarter: 'Q1 \'25', netNewARR: 4.8, smSpend: 6.2, magicNumber: 4.8 / priorSmSpend[4] },
  { quarter: 'Q2 \'25', netNewARR: 5.6, smSpend: 6.5, magicNumber: 5.6 / priorSmSpend[5] },
  { quarter: 'Q3 \'25', netNewARR: 6.3, smSpend: 6.8, magicNumber: 6.3 / priorSmSpend[6] },
  { quarter: 'Q4 \'25', netNewARR: 7.2, smSpend: 7.1, magicNumber: 7.2 / priorSmSpend[7] },
];

export const getQuarter = (d: MagicNumberDatum) => d.quarter;
export const getNetNewARR = (d: MagicNumberDatum) => d.netNewARR;
export const getSmSpend = (d: MagicNumberDatum) => d.smSpend;
export const getMagicNumber = (d: MagicNumberDatum) => d.magicNumber;

export const quarterLabels = magicData.map(getQuarter);

export const maxBarValue = Math.max(
  ...magicData.map((d) => Math.max(d.netNewARR, d.smSpend)),
);

export const magicDomain: [number, number] = [0, 1.4];
export const barDomain: [number, number] = [0, maxBarValue * 1.15];

export const currentMagicNumber = magicData[magicData.length - 1].magicNumber;

export function toExportRows(): ExportRow[] {
  return magicData.map((d) => ({
    Quarter: d.quarter,
    'Net New ARR ($M)': Math.round(d.netNewARR * 100) / 100,
    'S&M Spend ($M)': Math.round(d.smSpend * 100) / 100,
    'Magic Number': Math.round(d.magicNumber * 100) / 100,
  }));
}

export function fromExportRows(rows: ExportRow[]): MagicNumberDatum[] {
  if (!rows.length) return [];
  const strCol = findStringColumn(rows, ['quarter', 'period', 'label', 'name']);
  const numCols = numericColumns(rows);
  if (numCols.length < 2) return [];
  return rows.map(row => {
    const arr = Number(row[numCols[0]] ?? 0);
    const sm = Number(row[numCols[1]] ?? 0);
    const magic = numCols.length >= 3 ? Number(row[numCols[2]] ?? 0) : (sm > 0 ? arr / sm : 0);
    return {
      quarter: strCol ? String(row[strCol] ?? '') : '',
      netNewARR: arr,
      smSpend: sm,
      magicNumber: magic,
    };
  });
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : magicData;
  const maxBar = Math.max(...data.map((d) => Math.max(d.netNewARR, d.smSpend)));
  return {
    magicData: data,
    quarterLabels: data.map(getQuarter),
    maxBarValue: maxBar,
    barDomain: [0, maxBar * 1.15] as [number, number],
    currentMagicNumber: data[data.length - 1].magicNumber,
  };
}
