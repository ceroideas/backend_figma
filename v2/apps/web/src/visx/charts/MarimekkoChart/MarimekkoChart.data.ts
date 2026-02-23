import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn } from '@core/data';

export interface MarimekkoSegment {
  label: string;
  value: number;
}

export interface MarimekkoDatum {
  region: string;
  total: number;
  segments: MarimekkoSegment[];
}

export const segmentKeys = ['companyA', 'companyB', 'companyC', 'others'] as const;
export type SegmentKey = typeof segmentKeys[number];

export const segmentLabels: Record<SegmentKey, string> = {
  companyA: 'Company A',
  companyB: 'Company B',
  companyC: 'Company C',
  others: 'Others',
};

export const marimekkoData: MarimekkoDatum[] = [
  {
    region: 'North America',
    total: 420,
    segments: [
      { label: 'companyA', value: 168 },
      { label: 'companyB', value: 105 },
      { label: 'companyC', value: 84 },
      { label: 'others', value: 63 },
    ],
  },
  {
    region: 'Europe',
    total: 340,
    segments: [
      { label: 'companyA', value: 102 },
      { label: 'companyB', value: 119 },
      { label: 'companyC', value: 68 },
      { label: 'others', value: 51 },
    ],
  },
  {
    region: 'Asia Pacific',
    total: 510,
    segments: [
      { label: 'companyA', value: 153 },
      { label: 'companyB', value: 102 },
      { label: 'companyC', value: 178 },
      { label: 'others', value: 77 },
    ],
  },
  {
    region: 'Latin America',
    total: 180,
    segments: [
      { label: 'companyA', value: 45 },
      { label: 'companyB', value: 54 },
      { label: 'companyC', value: 36 },
      { label: 'others', value: 45 },
    ],
  },
  {
    region: 'Middle East & Africa',
    total: 150,
    segments: [
      { label: 'companyA', value: 30 },
      { label: 'companyB', value: 37 },
      { label: 'companyC', value: 45 },
      { label: 'others', value: 38 },
    ],
  },
];

export const grandTotal = marimekkoData.reduce((sum, d) => sum + d.total, 0);

/** Pre-computed cumulative x positions (normalised 0-1) for each region column */
export interface ComputedColumn {
  region: string;
  x0: number;
  x1: number;
  widthFraction: number;
  datum: MarimekkoDatum;
  stackedSegments: {
    label: string;
    y0: number;
    y1: number;
    value: number;
    fraction: number;
  }[];
}

export const computedColumns: ComputedColumn[] = (() => {
  let cumX = 0;
  return marimekkoData.map((d) => {
    const wFrac = d.total / grandTotal;
    const x0 = cumX;
    const x1 = cumX + wFrac;
    cumX = x1;

    let cumY = 0;
    const stackedSegments = d.segments.map((seg) => {
      const fraction = seg.value / d.total;
      const y0 = cumY;
      const y1 = cumY + fraction;
      cumY = y1;
      return { label: seg.label, y0, y1, value: seg.value, fraction };
    });

    return { region: d.region, x0, x1, widthFraction: wFrac, datum: d, stackedSegments };
  });
})();

export const getRegion = (d: MarimekkoDatum) => d.region;
export const getTotal = (d: MarimekkoDatum) => d.total;

export function toExportRows(): ExportRow[] {
  return marimekkoData.flatMap((d) =>
    d.segments.map((seg) => ({
      Region: d.region,
      'Market Size': d.total,
      Segment: segmentLabels[seg.label as SegmentKey] ?? seg.label,
      Value: seg.value,
      'Share of Region': `${((seg.value / d.total) * 100).toFixed(1)}%`,
      'Share of Total': `${((seg.value / grandTotal) * 100).toFixed(1)}%`,
    })),
  );
}

export function fromExportRows(rows: ExportRow[]): MarimekkoDatum[] {
  if (!rows.length) return [];
  const regionKey = findStringColumn(rows, ['region', 'group', 'category']);
  const segKey = findStringColumn(rows, ['segment', 'label', 'name', 'item', 'title']);
  const valKey = findNumericColumn(rows, ['value', 'amount', 'count', 'total', 'score', 'size']);
  if (!regionKey || !valKey) return [];
  const regionMap = new Map<string, { total: number; segments: MarimekkoSegment[] }>();
  for (const row of rows) {
    const region = String(row[regionKey] ?? '');
    const seg = segKey ? String(row[segKey] ?? '') : '';
    const val = Number(row[valKey] ?? 0) || 0;
    if (!regionMap.has(region)) regionMap.set(region, { total: 0, segments: [] });
    const entry = regionMap.get(region)!;
    entry.segments.push({ label: seg, value: val });
    entry.total += val;
  }
  return Array.from(regionMap.entries()).map(([region, entry]) => ({
    region,
    total: entry.total,
    segments: entry.segments,
  }));
}

function buildComputedColumns(data: MarimekkoDatum[]): { computedColumns: ComputedColumn[]; grandTotal: number } {
  const gt = data.reduce((sum, d) => sum + d.total, 0);
  let cumX = 0;
  const cols: ComputedColumn[] = data.map((d) => {
    const wFrac = gt > 0 ? d.total / gt : 0;
    const x0 = cumX;
    const x1 = cumX + wFrac;
    cumX = x1;
    let cumY = 0;
    const stackedSegments = d.segments.map((seg) => {
      const fraction = d.total > 0 ? seg.value / d.total : 0;
      const y0 = cumY;
      const y1 = cumY + fraction;
      cumY = y1;
      return { label: seg.label, y0, y1, value: seg.value, fraction };
    });
    return { region: d.region, x0, x1, widthFraction: wFrac, datum: d, stackedSegments };
  });
  return { computedColumns: cols, grandTotal: gt };
}

export function resolveData(extRows?: ExportRow[]) {
  if (!extRows) {
    return {
      computedColumns,
      grandTotal,
      marimekkoData,
    };
  }
  const data = fromExportRows(extRows);
  if (!data.length) {
    return { computedColumns, grandTotal, marimekkoData };
  }
  const { computedColumns: cols, grandTotal: gt } = buildComputedColumns(data);
  return {
    computedColumns: cols,
    grandTotal: gt,
    marimekkoData: data,
  };
}
