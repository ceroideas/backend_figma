import type { ExportRow } from '@core/types';
import { padDomainFromZero } from '@core/utils/domainPad';
import { findStringColumn, findNumericColumn, remainingNumericColumns } from '@core/data';

export interface BulletDatum {
  kpi: string;
  actual: number;
  target: number;
  ranges: [number, number, number]; // [poor, satisfactory, good]
}

export const bulletData: BulletDatum[] = [
  { kpi: 'Revenue', actual: 270, target: 250, ranges: [150, 225, 300] },
  { kpi: 'Profit', actual: 165, target: 180, ranges: [100, 160, 200] },
  { kpi: 'Customer Satisfaction', actual: 82, target: 75, ranges: [50, 70, 90] },
  { kpi: 'Market Share', actual: 43, target: 50, ranges: [30, 45, 60] },
  { kpi: 'Employee Engagement', actual: 68, target: 70, ranges: [40, 60, 80] },
];

export const getKpi = (d: BulletDatum) => d.kpi;
export const getActual = (d: BulletDatum) => d.actual;
export const getTarget = (d: BulletDatum) => d.target;
export const getRanges = (d: BulletDatum) => d.ranges;

export const yDomain = bulletData.map(getKpi);
export const xDomain = padDomainFromZero(Math.max(...bulletData.map(d => d.ranges[2])), 0.05);

export function toExportRows(): ExportRow[] {
  return bulletData.map((d) => ({
    KPI: d.kpi,
    Actual: d.actual,
    Target: d.target,
    'Poor Range': d.ranges[0],
    'Satisfactory Range': d.ranges[1],
    'Good Range': d.ranges[2],
  }));
}

export function fromExportRows(rows: ExportRow[]): BulletDatum[] {
  if (!rows.length) return [];
  const strCol = findStringColumn(rows, ['kpi', 'metric', 'name', 'label', 'category']);
  const actualCol = findNumericColumn(rows, ['actual', 'value', 'current']);
  const targetCol = findNumericColumn(rows, ['target', 'goal', 'benchmark']);
  const poorCol = findNumericColumn(rows, ['poor', 'low', 'min']);
  const satCol = findNumericColumn(rows, ['satisfactory', 'medium', 'mid', 'average']);
  const goodCol = findNumericColumn(rows, ['good', 'high', 'max']);
  // Fallback: use remaining numeric columns in order
  const usedCols = [actualCol, targetCol, poorCol, satCol, goodCol].filter(Boolean) as string[];
  const remaining = remainingNumericColumns(rows, usedCols);
  const act = actualCol ?? remaining[0] ?? '';
  const tgt = targetCol ?? remaining[1] ?? remaining[0] ?? '';
  const poor = poorCol ?? remaining[2] ?? remaining[0] ?? '';
  const sat = satCol ?? remaining[3] ?? remaining[1] ?? '';
  const good = goodCol ?? remaining[4] ?? remaining[2] ?? '';
  return rows.map(row => ({
    kpi: strCol ? String(row[strCol] ?? '') : '',
    actual: Number(row[act] ?? 0),
    target: Number(row[tgt] ?? 0),
    ranges: [
      Number(row[poor] ?? 0),
      Number(row[sat] ?? 0),
      Number(row[good] ?? 0),
    ] as [number, number, number],
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : bulletData;
  return {
    bulletData: data,
    yDomain: data.map(getKpi),
    xDomain: padDomainFromZero(Math.max(...data.map(d => d.ranges[2])), 0.05),
  };
}
