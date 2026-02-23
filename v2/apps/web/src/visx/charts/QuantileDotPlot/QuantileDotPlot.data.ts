import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn } from '@core/data';

export interface QDScenario {
  label: string;
  probability: number;
  subtitle?: string;
}

export interface QDGridCell {
  row: number;
  col: number;
  index: number;
  filled: boolean;
  scenarioIndex: number;
}

/** 3 inline scenarios: clinical trial comparison */
export const quantileDotData: QDScenario[] = [
  { label: 'Treatment A', probability: 73, subtitle: '73 out of 100' },
  { label: 'Treatment B', probability: 58, subtitle: '58 out of 100' },
  { label: 'Placebo',     probability: 31, subtitle: '31 out of 100' },
];

export const getLabel = (d: QDScenario) => d.label;
export const getProbability = (d: QDScenario) => d.probability;

/** Build a 10x10 grid for a single scenario */
function buildGrid(probability: number, scenarioIndex: number): QDGridCell[] {
  const clamped = Math.max(0, Math.min(100, Math.round(probability)));
  const cells: QDGridCell[] = [];
  for (let row = 9; row >= 0; row--) {
    for (let col = 0; col < 10; col++) {
      const index = (9 - row) * 10 + col;
      cells.push({
        row,
        col,
        index,
        filled: index < clamped,
        scenarioIndex,
      });
    }
  }
  return cells;
}

export function toExportRows(): ExportRow[] {
  return quantileDotData.map(d => ({
    Scenario: d.label,
    'Probability (%)': d.probability,
  }));
}

export function fromExportRows(rows: ExportRow[]): QDScenario[] {
  if (!rows.length) return [];
  const labelCol = findStringColumn(rows, ['label', 'name', 'scenario', 'treatment', 'group']);
  const probCol = findNumericColumn(rows, ['probability', 'prob', 'percent', 'pct', 'value', 'rate']);
  if (!labelCol || !probCol) return [];
  return rows.map(r => {
    const prob = Number(r[probCol]) || 0;
    const clamped = Math.max(0, Math.min(100, prob));
    return {
      label: String(r[labelCol] ?? ''),
      probability: clamped,
      subtitle: `${Math.round(clamped)} out of 100`,
    };
  });
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : quantileDotData;
  const scenarios = data.length > 0 ? data.slice(0, 3) : quantileDotData;
  const grids = scenarios.map((s, i) => buildGrid(s.probability, i));
  return { data: scenarios, grids };
}
