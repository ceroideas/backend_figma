import type { ExportRow } from '@core/types';
import { findStringColumn, remainingNumericColumns } from '@core/data';

export interface KpiDatum {
  name: string;
  actual: number;
  target: number;
  max: number;
  unit?: string;
}

export interface PerspectiveDatum {
  perspective: string;
  key: string;
  kpis: KpiDatum[];
}

export const scorecardData: PerspectiveDatum[] = [
  {
    perspective: 'Financial',
    key: 'financial',
    kpis: [
      { name: 'Revenue Growth', actual: 78, target: 85, max: 100, unit: '%' },
      { name: 'Profit Margin', actual: 62, target: 70, max: 100, unit: '%' },
      { name: 'Return on Investment', actual: 88, target: 80, max: 100, unit: '%' },
    ],
  },
  {
    perspective: 'Customer',
    key: 'customer',
    kpis: [
      { name: 'Satisfaction Score', actual: 82, target: 90, max: 100, unit: '%' },
      { name: 'Retention Rate', actual: 91, target: 85, max: 100, unit: '%' },
      { name: 'Net Promoter Score', actual: 72, target: 75, max: 100, unit: '' },
    ],
  },
  {
    perspective: 'Internal Process',
    key: 'process',
    kpis: [
      { name: 'Cycle Time', actual: 68, target: 80, max: 100, unit: '%' },
      { name: 'Quality Rate', actual: 94, target: 95, max: 100, unit: '%' },
      { name: 'Utilization', actual: 85, target: 82, max: 100, unit: '%' },
    ],
  },
  {
    perspective: 'Learning & Growth',
    key: 'learning',
    kpis: [
      { name: 'Training Hours', actual: 76, target: 80, max: 100, unit: '%' },
      { name: 'Innovation Index', actual: 65, target: 70, max: 100, unit: '' },
      { name: 'Engagement', actual: 83, target: 85, max: 100, unit: '%' },
    ],
  },
];

export function toExportRows(): ExportRow[] {
  const rows: ExportRow[] = [];
  scorecardData.forEach((p) => {
    p.kpis.forEach((k) => {
      rows.push({
        Perspective: p.perspective,
        KPI: k.name,
        Actual: k.actual,
        Target: k.target,
        '% of Target': Math.round((k.actual / k.target) * 100),
        Status: k.actual >= k.target ? 'Met' : k.actual >= k.target * 0.9 ? 'Close' : 'Miss',
      });
    });
  });
  return rows;
}

export function fromExportRows(rows: ExportRow[]): PerspectiveDatum[] {
  if (!rows.length) return [];
  const perspCol = findStringColumn(rows, ['perspective', 'category', 'group', 'section']);
  const kpiCol = findStringColumn(rows, ['kpi', 'name', 'label', 'metric', 'item', 'title']);
  const numCols = remainingNumericColumns(rows, []);

  const perspMap = new Map<string, KpiDatum[]>();
  for (const row of rows) {
    const perspName = perspCol ? String(row[perspCol] ?? 'General') : 'General';
    const kpiName = kpiCol ? String(row[kpiCol] ?? '') : '';
    const kpi: KpiDatum = {
      name: kpiName,
      actual: Number(row[numCols[0] ?? ''] ?? 0) || 0,
      target: Number(row[numCols[1] ?? ''] ?? 0) || 0,
      max: Number(row[numCols[2] ?? ''] ?? 100) || 100,
    };
    const existing = perspMap.get(perspName);
    if (existing) existing.push(kpi);
    else perspMap.set(perspName, [kpi]);
  }

  return Array.from(perspMap.entries()).map(([name, kpis]) => ({
    perspective: name,
    key: name.toLowerCase().replace(/[^a-z0-9]/g, ''),
    kpis,
  }));
}

export function resolveData(extRows?: ExportRow[]): { scorecardData: PerspectiveDatum[] } {
  const data = extRows ? fromExportRows(extRows) : scorecardData;
  return {
    scorecardData: data,
  };
}
