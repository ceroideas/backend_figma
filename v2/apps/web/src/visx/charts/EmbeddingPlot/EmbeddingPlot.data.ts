import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn } from '@core/data';
import { padDomain } from '@core/utils/domainPad';

export interface EmbeddingDatum {
  x: number;
  y: number;
  cluster: string;
  label?: string;
}

export const getX = (d: EmbeddingDatum) => d.x;
export const getY = (d: EmbeddingDatum) => d.y;
export const getCluster = (d: EmbeddingDatum) => d.cluster;
export const getLabel = (d: EmbeddingDatum) => d.label;

// Seed-based pseudo-random for reproducibility
function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function generateClusterData(): EmbeddingDatum[] {
  const rng = seededRandom(42);
  const clusters: { name: string; cx: number; cy: number; spread: number; count: number }[] = [
    { name: 'Technology', cx: -8, cy: 6, spread: 2.5, count: 35 },
    { name: 'Finance', cx: 7, cy: 5, spread: 2.2, count: 32 },
    { name: 'Health', cx: -3, cy: -7, spread: 2.8, count: 38 },
    { name: 'Sports', cx: 8, cy: -5, spread: 2.0, count: 30 },
    { name: 'Arts', cx: -1, cy: 1, spread: 3.0, count: 35 },
  ];

  const data: EmbeddingDatum[] = [];
  let idx = 0;
  for (const c of clusters) {
    for (let i = 0; i < c.count; i++) {
      // Box-Muller transform for normal distribution
      const u1 = rng();
      const u2 = rng();
      const z0 = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
      const z1 = Math.sqrt(-2 * Math.log(u1)) * Math.sin(2 * Math.PI * u2);
      data.push({
        x: Math.round((c.cx + z0 * c.spread) * 100) / 100,
        y: Math.round((c.cy + z1 * c.spread) * 100) / 100,
        cluster: c.name,
        label: `doc_${idx++}`,
      });
    }
  }
  return data;
}

const staticData = generateClusterData();

export function toExportRows(): ExportRow[] {
  return staticData.map((d) => ({
    X: d.x,
    Y: d.y,
    Cluster: d.cluster,
    ...(d.label ? { Label: d.label } : {}),
  }));
}

export function fromExportRows(rows: ExportRow[]): EmbeddingDatum[] {
  if (!rows.length) return [];
  const xKey = findNumericColumn(rows, ['x', 'dim1', 'component_1', 'tsne_1', 'umap_1']);
  const yKey = findNumericColumn(rows, ['y', 'dim2', 'component_2', 'tsne_2', 'umap_2']);
  const clusterKey = findStringColumn(rows, ['cluster', 'class', 'label', 'group']);
  if (!xKey || !yKey || !clusterKey) return [];
  const labelKey = findStringColumn(rows, ['label', 'name', 'id', 'item']);
  return rows.map((row) => ({
    x: Number(row[xKey] ?? 0) || 0,
    y: Number(row[yKey] ?? 0) || 0,
    cluster: String(row[clusterKey] ?? ''),
    ...(labelKey && row[labelKey] != null ? { label: String(row[labelKey]) } : {}),
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : staticData;
  const clusters = [...new Set(data.map(getCluster))];
  return {
    data,
    clusters,
    xDomain: padDomain(Math.min(...data.map(getX)), Math.max(...data.map(getX)), 0.05),
    yDomain: padDomain(Math.min(...data.map(getY)), Math.max(...data.map(getY)), 0.05),
  };
}
