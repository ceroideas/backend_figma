import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn, findColumn } from '@core/data';

export interface AnsoffMatrixDatum {
  strategy: string;
  description: string;
  risk: 1 | 2 | 3 | 4;
  riskLabel: string;
  row: 0 | 1;
  col: 0 | 1;
}

export type AnsoffEntry = AnsoffMatrixDatum;

const RISK_LABELS: Record<number, string> = { 1: 'Low', 2: 'Moderate', 3: 'High', 4: 'High' };
const POSITIONS: Array<{ row: 0 | 1; col: 0 | 1 }> = [
  { row: 0, col: 0 },
  { row: 0, col: 1 },
  { row: 1, col: 0 },
  { row: 1, col: 1 },
];

export const ansoffData: AnsoffEntry[] = [
  {
    strategy: 'Market Penetration',
    description: 'Increase share in existing markets',
    risk: 1,
    riskLabel: 'Low',
    row: 0,
    col: 0,
  },
  {
    strategy: 'Product Development',
    description: 'New products for existing markets',
    risk: 2,
    riskLabel: 'Moderate',
    row: 0,
    col: 1,
  },
  {
    strategy: 'Market Development',
    description: 'Existing products in new markets',
    risk: 2,
    riskLabel: 'Moderate',
    row: 1,
    col: 0,
  },
  {
    strategy: 'Diversification',
    description: 'New products in new markets',
    risk: 4,
    riskLabel: 'High',
    row: 1,
    col: 1,
  },
];

export const getStrategy = (d: AnsoffEntry) => d.strategy;
export const getRisk = (d: AnsoffEntry) => d.risk;
export const getRiskLabel = (d: AnsoffEntry) => d.riskLabel;
export const getRow = (d: AnsoffEntry) => d.row;
export const getCol = (d: AnsoffEntry) => d.col;

export function toExportRows(): ExportRow[] {
  return ansoffData.map((d) => ({
    Strategy: d.strategy,
    Description: d.description,
    Risk: d.risk,
    'Risk Level': d.riskLabel,
  }));
}

export function fromExportRows(rows: ExportRow[]): AnsoffEntry[] {
  if (!rows.length) return [];
  const stratCol = findStringColumn(rows, ['strategy', 'name', 'label', 'quadrant']);
  const descCol = findColumn(rows, ['description', 'desc', 'detail', 'summary'], (v) => typeof v === 'string');
  const riskCol = findNumericColumn(rows, ['risk', 'score', 'level', 'value']);
  const riskLabelCol = findColumn(rows, ['risk level', 'risklevel', 'risk_level', 'severity'], (v) => typeof v === 'string');

  return rows.map((row, i) => {
    const pos = POSITIONS[i % POSITIONS.length];
    const riskVal = riskCol ? Math.min(4, Math.max(1, Math.round(Number(row[riskCol])))) as 1 | 2 | 3 | 4 : (i + 1) as 1 | 2 | 3 | 4;
    return {
      strategy: stratCol ? String(row[stratCol]) : `Strategy ${i + 1}`,
      description: descCol ? String(row[descCol]) : '',
      risk: riskVal,
      riskLabel: riskLabelCol ? String(row[riskLabelCol]) : (RISK_LABELS[riskVal] ?? 'Moderate'),
      row: pos.row,
      col: pos.col,
    };
  });
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : ansoffData;
  return { ansoffData: data };
}
