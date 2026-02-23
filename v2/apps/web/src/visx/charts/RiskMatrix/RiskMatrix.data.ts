import type { ExportRow } from '@core/types';
import { findStringColumn, numericColumns } from '@core/data';

export interface RiskDatum {
  name: string;
  likelihood: number;
  impact: number;
}

export const riskData: RiskDatum[] = [
  { name: 'Data Breach', likelihood: 4, impact: 5 },
  { name: 'Supply Chain', likelihood: 3, impact: 4 },
  { name: 'Regulatory Fine', likelihood: 2, impact: 4 },
  { name: 'Staff Turnover', likelihood: 3, impact: 2 },
  { name: 'System Outage', likelihood: 3, impact: 5 },
  { name: 'Market Shift', likelihood: 2, impact: 3 },
  { name: 'IP Theft', likelihood: 1, impact: 5 },
  { name: 'PR Crisis', likelihood: 2, impact: 3 },
  { name: 'Natural Disaster', likelihood: 1, impact: 4 },
  { name: 'Budget Overrun', likelihood: 4, impact: 2 },
];

export const likelihoodLabels = ['Rare', 'Unlikely', 'Possible', 'Likely', 'Almost Certain'];
export const impactLabels = ['Negligible', 'Minor', 'Moderate', 'Major', 'Catastrophic'];

export const gridDomain = ['1', '2', '3', '4', '5'];

export const getName = (d: RiskDatum) => d.name;
export const getLikelihood = (d: RiskDatum) => d.likelihood;
export const getImpact = (d: RiskDatum) => d.impact;
export const getScore = (d: RiskDatum) => d.likelihood * d.impact;

export function toExportRows(): ExportRow[] {
  return riskData.map((d) => ({
    Risk: d.name,
    Likelihood: d.likelihood,
    'Likelihood Label': likelihoodLabels[d.likelihood - 1],
    Impact: d.impact,
    'Impact Label': impactLabels[d.impact - 1],
    Score: d.likelihood * d.impact,
  }));
}

export function fromExportRows(rows: ExportRow[]): RiskDatum[] {
  if (!rows.length) return [];
  const numCols = numericColumns(rows);
  const strCol = findStringColumn(rows);
  if (numCols.length < 2) return [];
  return rows.map(row => ({
    name: strCol ? String(row[strCol] ?? '') : '',
    likelihood: Number(row[numCols[0]] ?? 0),
    impact: Number(row[numCols[1]] ?? 0),

  } as RiskDatum));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : riskData;
  return {
    riskData: data,
    gridDomain,
    likelihoodLabels,
    impactLabels,
  };
}
