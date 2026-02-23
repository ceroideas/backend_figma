import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn, findColumn } from '@core/data';

export interface RingData {
  ring: number;
  label: string;
  value: number;
  parentLabel?: string;
}

/* ── Ring 0 (inner): top-level categories ── */
const ring0: RingData[] = [
  { ring: 0, label: 'Digital', value: 55 },
  { ring: 0, label: 'Traditional', value: 30 },
  { ring: 0, label: 'Experiential', value: 15 },
];

/* ── Ring 1 (middle): subdivisions of ring 0 ── */
const ring1: RingData[] = [
  { ring: 1, label: 'Social Media', value: 25, parentLabel: 'Digital' },
  { ring: 1, label: 'SEM/SEO', value: 18, parentLabel: 'Digital' },
  { ring: 1, label: 'Email', value: 12, parentLabel: 'Digital' },
  { ring: 1, label: 'TV', value: 15, parentLabel: 'Traditional' },
  { ring: 1, label: 'Print', value: 10, parentLabel: 'Traditional' },
  { ring: 1, label: 'Radio', value: 5, parentLabel: 'Traditional' },
  { ring: 1, label: 'Events', value: 10, parentLabel: 'Experiential' },
  { ring: 1, label: 'Sponsorship', value: 5, parentLabel: 'Experiential' },
];

/* ── Ring 2 (outer): further subdivisions of ring 1 ── */
const ring2: RingData[] = [
  { ring: 2, label: 'Instagram', value: 10, parentLabel: 'Social Media' },
  { ring: 2, label: 'TikTok', value: 8, parentLabel: 'Social Media' },
  { ring: 2, label: 'LinkedIn', value: 7, parentLabel: 'Social Media' },
  { ring: 2, label: 'Google Ads', value: 10, parentLabel: 'SEM/SEO' },
  { ring: 2, label: 'Organic SEO', value: 8, parentLabel: 'SEM/SEO' },
  { ring: 2, label: 'Newsletters', value: 7, parentLabel: 'Email' },
  { ring: 2, label: 'Drip Campaigns', value: 5, parentLabel: 'Email' },
  { ring: 2, label: 'Broadcast', value: 9, parentLabel: 'TV' },
  { ring: 2, label: 'Streaming', value: 6, parentLabel: 'TV' },
  { ring: 2, label: 'Magazines', value: 6, parentLabel: 'Print' },
  { ring: 2, label: 'Newspapers', value: 4, parentLabel: 'Print' },
  { ring: 2, label: 'Podcasts', value: 5, parentLabel: 'Radio' },
  { ring: 2, label: 'Trade Shows', value: 6, parentLabel: 'Events' },
  { ring: 2, label: 'Activations', value: 4, parentLabel: 'Events' },
  { ring: 2, label: 'Sports', value: 3, parentLabel: 'Sponsorship' },
  { ring: 2, label: 'Arts', value: 2, parentLabel: 'Sponsorship' },
];

/** All rings grouped by index */
export const rings: RingData[][] = [ring0, ring1, ring2];

/** Flat static data for D2 compliance (all rings combined) */
export const nestedDonutData: RingData[] = [...ring0, ...ring1, ...ring2];

/** Total value across the top-level ring (used for percentage calculations) */
export const grandTotal = ring0.reduce((s, d) => s + d.value, 0);

/** Ring totals – each ring should sum to the same grand total */
export const ringTotals = rings.map((r) => r.reduce((s, d) => s + d.value, 0));

/* ── Pre-computed angles (radians, 0-2PI) for each segment in each ring ── */
export interface ArcDatum extends RingData {
  startAngle: number;
  endAngle: number;
}

function computeArcs(segments: RingData[], total: number): ArcDatum[] {
  let cursor = 0;
  return segments.map((seg) => {
    const angle = (seg.value / total) * Math.PI * 2;
    const arc: ArcDatum = {
      ...seg,
      startAngle: cursor,
      endAngle: cursor + angle,
    };
    cursor += angle;
    return arc;
  });
}

export const ringArcs: ArcDatum[][] = rings.map((r, i) => computeArcs(r, ringTotals[i]));

/* ── Accessors ── */
export const getLabel = (d: RingData) => d.label;
export const getValue = (d: RingData) => d.value;
export const getRing = (d: RingData) => d.ring;
export const getParent = (d: RingData) => d.parentLabel;

/* ── Ancestry chain helper ── */
export function getAncestryChain(d: RingData): string {
  const chain: string[] = [d.label];
  let ringIdx: number = d.ring;
  let parentName: string | undefined = d.parentLabel;
  while (parentName != null && ringIdx > 0) {
    chain.unshift(parentName);
    const parentRing: RingData[] = rings[ringIdx - 1];
    const found: RingData | undefined = parentRing.find(
      (seg: RingData) => seg.label === parentName,
    );
    parentName = found?.parentLabel;
    ringIdx = ringIdx - 1;
  }
  return chain.join(' > ');
}

/* ── Export rows for CSV / XLS ── */
export function toExportRows(): ExportRow[] {
  const rows: ExportRow[] = [];
  for (const ring of rings) {
    for (const seg of ring) {
      rows.push({
        Ring: seg.ring,
        Label: seg.label,
        Parent: seg.parentLabel ?? '',
        Value: seg.value,
        Percentage: Math.round((seg.value / grandTotal) * 1000) / 10,
      });
    }
  }
  return rows;
}

export function fromExportRows(rows: ExportRow[]): RingData[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['label', 'name', 'category', 'item', 'title']);
  const valueKey = findNumericColumn(rows, ['ring']);
  if (!labelKey || !valueKey) return [];
  const parentKey = findColumn(rows, ['parent', 'parentlabel', 'parent label'], v => typeof v === 'string');
  return rows.map(row => ({
    label: String(row[labelKey] ?? ''),
    ring: Number(row[valueKey] ?? 0) || 0,
    value: Number(row[findColumn(rows, ['value', 'amount', 'count', 'total', 'score', 'size'], v => typeof v === 'number') ?? ''] ?? 0) || 0,
    parentLabel: parentKey ? (String(row[parentKey] ?? '') || undefined) : undefined,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const flat = extRows ? fromExportRows(extRows) : [...ring0, ...ring1, ...ring2];

  // Group by ring index
  const byRing: Map<number, RingData[]> = new Map();
  for (const d of flat) {
    if (!byRing.has(d.ring)) byRing.set(d.ring, []);
    byRing.get(d.ring)!.push(d);
  }
  const resolvedRings: RingData[][] = [...byRing.keys()]
    .sort((a, b) => a - b)
    .map((k) => byRing.get(k)!);

  const gt = resolvedRings[0]?.reduce((s, d) => s + d.value, 0) ?? 0;
  const rt = resolvedRings.map((r) => r.reduce((s, d) => s + d.value, 0));
  const ra: ArcDatum[][] = resolvedRings.map((r, i) => computeArcs(r, rt[i]));

  return {
    rings: resolvedRings,
    grandTotal: gt,
    ringTotals: rt,
    ringArcs: ra,
  };
}
