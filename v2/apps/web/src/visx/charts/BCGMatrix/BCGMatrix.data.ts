import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn, numericColumns } from '@core/data';
import { padDomainFromZero, padDomain } from '@core/utils/domainPad';

export interface BCGDatum {
  unit: string;
  marketShare: number;  // 0-2 (relative market share)
  growthRate: number;    // percentage like 2-25
  revenue: number;       // millions
}

export const bcgData: BCGDatum[] = [
  { unit: 'Cloud Services', marketShare: 1.8, growthRate: 22, revenue: 450 },
  { unit: 'Mobile Apps', marketShare: 1.4, growthRate: 18, revenue: 280 },
  { unit: 'Enterprise SW', marketShare: 1.6, growthRate: 5, revenue: 520 },
  { unit: 'Legacy Systems', marketShare: 0.4, growthRate: 2, revenue: 180 },
  { unit: 'AI Platform', marketShare: 0.6, growthRate: 24, revenue: 120 },
  { unit: 'Data Analytics', marketShare: 1.2, growthRate: 14, revenue: 340 },
  { unit: 'IoT Solutions', marketShare: 0.3, growthRate: 16, revenue: 80 },
  { unit: 'Cybersecurity', marketShare: 0.8, growthRate: 20, revenue: 200 },
];

/** Quadrant thresholds */
export const shareThreshold = 1.0;
export const growthThreshold = 10;

export const getUnit = (d: BCGDatum) => d.unit;
export const getShare = (d: BCGDatum) => d.marketShare;
export const getGrowth = (d: BCGDatum) => d.growthRate;
export const getRevenue = (d: BCGDatum) => d.revenue;

export type Quadrant = 'stars' | 'cashCows' | 'questionMarks' | 'dogs';

export function getQuadrant(d: BCGDatum): Quadrant {
  if (d.marketShare >= shareThreshold && d.growthRate >= growthThreshold) return 'stars';
  if (d.marketShare >= shareThreshold && d.growthRate < growthThreshold) return 'cashCows';
  if (d.marketShare < shareThreshold && d.growthRate >= growthThreshold) return 'questionMarks';
  return 'dogs';
}

export function toExportRows(): ExportRow[] {
  return bcgData.map((d) => ({
    Unit: d.unit,
    'Market Share': d.marketShare,
    'Growth Rate (%)': d.growthRate,
    'Revenue ($M)': d.revenue,
  }));
}

export function fromExportRows(rows: ExportRow[]): BCGDatum[] {
  if (!rows.length) return [];
  const strCol = findStringColumn(rows, ['unit', 'name', 'product', 'business', 'label']);
  const numCols = numericColumns(rows);
  const shareCol = findNumericColumn(rows, ['share', 'market share', 'marketshare']);
  const growthCol = findNumericColumn(rows, ['growth', 'growth rate', 'growthrate']);
  const revenueCol = findNumericColumn(rows, ['revenue', 'sales', 'size']);
  // Fallback: use remaining numeric columns in positional order
  const remaining = numCols.filter(c => c !== shareCol && c !== growthCol && c !== revenueCol);
  return rows.map(row => ({
    unit: strCol ? String(row[strCol]) : '',
    marketShare: Number(row[shareCol ?? remaining[0] ?? numCols[0] ?? ''] ?? 0),
    growthRate: Number(row[growthCol ?? remaining[1] ?? numCols[1] ?? ''] ?? 0),
    revenue: Number(row[revenueCol ?? remaining[2] ?? numCols[2] ?? ''] ?? 0),
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : bcgData;
  const shares = data.map(getShare);
  const growths = data.map(getGrowth);
  const revenues = data.map(getRevenue);
  return {
    bcgData: data,
    shareDomain: padDomainFromZero(Math.max(...shares), 0.1),
    growthDomain: padDomainFromZero(Math.max(...growths), 0.1),
    revenueDomain: padDomain(Math.min(...revenues), Math.max(...revenues), 0.1),
  };
}
