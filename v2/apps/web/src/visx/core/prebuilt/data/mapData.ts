/**
 * Data mapping — auto-detect columns from ExportRow[] and map to renderer-specific formats.
 */
import type { ExportRow } from '../../types/chart';
import type { CartesianData, PieSlice, ScatterPoint, OHLCBar } from '../types';
import { isNumericColumn, findStringColumn, numericColumns } from '../../data/inference';

/* ── Column analysis ───────────────────────────────────────── */

export interface ColumnAnalysis {
  labelCol: string | null;
  numericCols: string[];
}

export function analyzeColumns(rows: ExportRow[], mapping?: Record<string, string>): ColumnAnalysis {
  if (!rows.length) return { labelCol: null, numericCols: [] };

  // Use explicit mapping if provided
  if (mapping?.label) {
    const numCols = mapping.values
      ? mapping.values.split(',').map(s => s.trim())
      : numericColumns(rows).filter(k => k !== mapping.label);
    return { labelCol: mapping.label, numericCols: numCols };
  }

  const labelCol = findStringColumn(rows);
  const numCols = numericColumns(rows).filter(k => k !== labelCol);

  return { labelCol, numericCols: numCols };
}

/* ── Cartesian mapping (bar/line/area/combo) ───────────────── */

function toNumber(v: string | number | undefined | null): number | null {
  if (v == null || v === '') return null;
  const n = typeof v === 'number' ? v : Number(String(v).replace(/[,$%]/g, ''));
  return isFinite(n) ? n : null;
}

export function mapToCartesian(rows: ExportRow[], mapping?: Record<string, string>): CartesianData {
  const { labelCol, numericCols } = analyzeColumns(rows, mapping);
  if (!numericCols.length) return { categories: [], series: [] };

  const categories = rows.map((r, i) => labelCol ? String(r[labelCol]) : `${i + 1}`);
  const series = numericCols.map(col => ({
    key: col,
    label: col,
    values: rows.map(r => toNumber(r[col])),
  }));

  return { categories, series };
}

/* ── Pie mapping ───────────────────────────────────────────── */

export function mapToPie(rows: ExportRow[], mapping?: Record<string, string>): PieSlice[] {
  const { labelCol, numericCols } = analyzeColumns(rows, mapping);
  const valueCol = numericCols[0];
  if (!valueCol) return [];

  return rows
    .map((r, i) => ({
      label: labelCol ? String(r[labelCol]) : `Slice ${i + 1}`,
      value: toNumber(r[valueCol]) ?? 0,
    }))
    .filter(s => s.value > 0);
}

/* ── Scatter mapping ───────────────────────────────────────── */

export function mapToScatter(rows: ExportRow[], mapping?: Record<string, string>): ScatterPoint[] {
  const keys = rows.length > 0 ? Object.keys(rows[0]) : [];

  // Explicit mapping
  const xCol = mapping?.x || keys.find(k => isNumericColumn(rows, k)) || null;
  const remainingNum = keys.filter(k => k !== xCol && isNumericColumn(rows, k));
  const yCol = mapping?.y || remainingNum[0] || null;
  const sizeCol = mapping?.size || remainingNum[1] || null;
  const groupCol = mapping?.group || keys.find(k => !isNumericColumn(rows, k)) || null;

  if (!xCol || !yCol) return [];

  const result: ScatterPoint[] = [];
  for (const r of rows) {
    const x = toNumber(r[xCol]);
    const y = toNumber(r[yCol]);
    if (x == null || y == null) continue;
    result.push({
      x,
      y,
      size: sizeCol ? (toNumber(r[sizeCol]) ?? undefined) : undefined,
      group: groupCol ? String(r[groupCol]) : undefined,
      label: groupCol ? String(r[groupCol]) : undefined,
    });
  }
  return result;
}

/* ── OHLC mapping (stock charts) ───────────────────────────── */

const OHLC_ALIASES: Record<string, string[]> = {
  date: ['date', 'time', 'timestamp', 'day', 'period'],
  open: ['open', 'o'],
  high: ['high', 'h', 'max'],
  low: ['low', 'l', 'min'],
  close: ['close', 'c', 'last', 'price'],
  volume: ['volume', 'vol', 'v', 'qty'],
};

function findByAlias(keys: string[], aliases: string[]): string | null {
  const lowerAliases = aliases.map(a => a.toLowerCase());
  return keys.find(k => lowerAliases.includes(k.toLowerCase())) ?? null;
}

export function mapToOHLC(rows: ExportRow[], mapping?: Record<string, string>): OHLCBar[] {
  const keys = rows.length > 0 ? Object.keys(rows[0]) : [];

  const dateCol = mapping?.date || findByAlias(keys, OHLC_ALIASES.date) || keys[0];
  const openCol = mapping?.open || findByAlias(keys, OHLC_ALIASES.open);
  const highCol = mapping?.high || findByAlias(keys, OHLC_ALIASES.high);
  const lowCol = mapping?.low || findByAlias(keys, OHLC_ALIASES.low);
  const closeCol = mapping?.close || findByAlias(keys, OHLC_ALIASES.close);
  const volumeCol = mapping?.volume || findByAlias(keys, OHLC_ALIASES.volume);

  if (!highCol || !lowCol || !closeCol) return [];

  return rows.map(r => ({
    date: String(r[dateCol] ?? ''),
    open: openCol ? (toNumber(r[openCol]) ?? 0) : 0,
    high: toNumber(r[highCol]) ?? 0,
    low: toNumber(r[lowCol]) ?? 0,
    close: toNumber(r[closeCol]) ?? 0,
    volume: volumeCol ? (toNumber(r[volumeCol]) ?? undefined) : undefined,
  }));
}
