import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn } from '@core/data';
import { padDomainFromZero } from '@core/utils/domainPad';

export interface PyramidPhasesDatum {
  phase: string;
  description: string;
  weight: number;
}

export const pyramidPhasesData: PyramidPhasesDatum[] = [
  { phase: 'Answer', description: 'Lead with the main idea', weight: 1 },
  { phase: 'Arguments', description: 'Support with grouped arguments or evidence', weight: 2 },
  { phase: 'Details', description: 'Drill down into details only as needed', weight: 3 },
];

export const getPhase = (d: PyramidPhasesDatum) => d.phase;
export const getDescription = (d: PyramidPhasesDatum) => d.description;
export const getWeight = (d: PyramidPhasesDatum) => d.weight;

export function toExportRows(): ExportRow[] {
  return pyramidPhasesData.map((d) => ({
    Phase: d.phase,
    Description: d.description,
    Weight: d.weight,
  }));
}

export function fromExportRows(rows: ExportRow[]): PyramidPhasesDatum[] {
  if (!rows.length) return [];
  const phaseCol = findStringColumn(rows, ['phase', 'tier', 'level', 'stage', 'name', 'label', 'step']);
  const descCol = findStringColumn(rows, ['description', 'desc', 'detail', 'text', 'summary', 'note']);
  const weightCol = findNumericColumn(rows, ['weight', 'size', 'value', 'order', 'rank', 'priority']);

  return rows.map((row, i) => ({
    phase: phaseCol ? String(row[phaseCol] ?? '') : `Phase ${i + 1}`,
    description: descCol ? String(row[descCol] ?? '') : '',
    weight: weightCol ? Number(row[weightCol] ?? i + 1) : i + 1,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : pyramidPhasesData;
  const maxWeight = Math.max(...data.map(getWeight), 1);
  return {
    data,
    maxWeight,
    weightDomain: padDomainFromZero(maxWeight, 0.1),
  };
}
