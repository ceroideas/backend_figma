import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn } from '@core/data';

export type ScenarioName = 'Bear' | 'Base' | 'Bull';

export interface ScenarioDatum {
  metric: string;
  scenario: ScenarioName;
  value: number;
}

export interface ScenarioGroup {
  metric: string;
  bear: number;
  base: number;
  bull: number;
}

export const scenarioProbabilities: Record<ScenarioName, number> = {
  Bear: 25,
  Base: 50,
  Bull: 25,
};

export const scenarioGroups: ScenarioGroup[] = [
  { metric: 'Revenue', bear: 82, base: 120, bull: 165 },
  { metric: 'EBITDA', bear: 14, base: 32, bull: 52 },
  { metric: 'Free Cash Flow', bear: 6, base: 22, bull: 40 },
  { metric: 'EPS', bear: 1.2, base: 3.5, bull: 5.8 },
];

export const scenarios: ScenarioName[] = ['Bear', 'Base', 'Bull'];

export const scenarioData: ScenarioDatum[] = scenarioGroups.flatMap((g) =>
  scenarios.map((s) => ({
    metric: g.metric,
    scenario: s,
    value: s === 'Bear' ? g.bear : s === 'Base' ? g.base : g.bull,
  })),
);

export const metrics = scenarioGroups.map((g) => g.metric);

export const yDomain: [number, number] = [0, Math.max(...scenarioData.map((d) => d.value)) * 1.15];

function formatValue(metric: string, value: number): string {
  if (metric === 'EPS') return `$${value.toFixed(1)}`;
  return `$${value}M`;
}

export { formatValue };

export function toExportRows(): ExportRow[] {
  return scenarioGroups.map((g) => ({
    Metric: g.metric,
    'Bear (25%)': g.bear,
    'Base (50%)': g.base,
    'Bull (25%)': g.bull,
  }));
}

export function fromExportRows(rows: ExportRow[]): ScenarioGroup[] {
  if (!rows.length) return [];
  const keys = Object.keys(rows[0]);
  const labelKey = findStringColumn(rows, ['metric']);
  if (!labelKey) return [];
  // Try to find bear/base/bull columns
  const numericKeys = keys.filter((k) => k !== labelKey);
  // Map the first three numeric columns to bear, base, bull (or use column name hints)
  const bearKey = numericKeys.find((k) => /bear/i.test(k)) ?? numericKeys[0];
  const baseKey = numericKeys.find((k) => /base/i.test(k)) ?? numericKeys[1];
  const bullKey = numericKeys.find((k) => /bull/i.test(k)) ?? numericKeys[2];
  return rows.map((row) => ({
    metric: String(row[labelKey] ?? ''),
    bear: Number(row[bearKey ?? ''] ?? 0) || 0,
    base: Number(row[baseKey ?? ''] ?? 0) || 0,
    bull: Number(row[bullKey ?? ''] ?? 0) || 0,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data: ScenarioGroup[] = extRows ? fromExportRows(extRows) : scenarioGroups;
  const flatData = data.flatMap((g) =>
    scenarios.map((s) => ({
      metric: g.metric,
      scenario: s,
      value: s === 'Bear' ? g.bear : s === 'Base' ? g.base : g.bull,
    })),
  );
  return {
    scenarioGroups: data,
    scenarioData: flatData,
    metrics: data.map((g) => g.metric),
    yDomain: [0, Math.max(...flatData.map((d) => d.value)) * 1.15] as [number, number],
  };
}
