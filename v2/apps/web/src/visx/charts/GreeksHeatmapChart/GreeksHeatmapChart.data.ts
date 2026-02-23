import type { ExportRow } from '@core/types';
import { findStringColumn, remainingNumericColumns } from '@core/data';

export interface DeltaCell {
  strike: number;
  expiration: string;
  delta: number;
  strikeIndex: number;
  expirationIndex: number;
}

export const strikes = [80, 85, 90, 95, 100, 105, 110, 115, 120];
export const expirations = ['1W', '2W', '1M', '2M', '3M', '6M'];
export const atmStrike = 100;

// Generate call delta values: higher for ITM (low strike), lower for OTM (high strike)
// Also increases with time to expiration
function computeDelta(strike: number, expirationIdx: number): number {
  const moneyness = (atmStrike - strike) / atmStrike; // positive = ITM
  const timeWeight = 0.3 + (expirationIdx / (expirations.length - 1)) * 0.4;
  // Simple approximation of Black-Scholes delta
  const base = 0.5 + moneyness * 2.5;
  const timeEffect = moneyness < 0 ? timeWeight * 0.3 : -timeWeight * 0.15;
  const delta = base + timeEffect;
  return Math.max(0.02, Math.min(0.99, Math.round(delta * 100) / 100));
}

export const deltaGrid: DeltaCell[] = [];
for (let ei = 0; ei < expirations.length; ei++) {
  for (let si = 0; si < strikes.length; si++) {
    deltaGrid.push({
      strike: strikes[si],
      expiration: expirations[ei],
      delta: computeDelta(strikes[si], ei),
      strikeIndex: si,
      expirationIndex: ei,
    });
  }
}

export function toExportRows(): ExportRow[] {
  return deltaGrid.map((d) => ({
    Strike: d.strike,
    Expiration: d.expiration,
    Delta: d.delta,
  }));
}

export function fromExportRows(rows: ExportRow[]): DeltaCell[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['expiration']);
  if (!labelKey) return [];
  const numCols = remainingNumericColumns(rows, []);
  return rows.map(row => ({
    expiration: String(row[labelKey] ?? ''),
    strike: Number(row[numCols[0] ?? ''] ?? 0) || 0,
    delta: Number(row[numCols[1] ?? ''] ?? 0) || 0,
    strikeIndex: Number(row[numCols[2] ?? ''] ?? 0) || 0,
    expirationIndex: Number(row[numCols[3] ?? ''] ?? 0) || 0,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : deltaGrid;
  const derivedStrikes = extRows
    ? [...new Set(data.map(d => d.strike))].sort((a, b) => a - b)
    : strikes;
  const derivedExpirations = extRows
    ? [...new Set(data.map(d => d.expiration))]
    : expirations;
  return {
    deltaGrid: data,
    strikes: derivedStrikes,
    expirations: derivedExpirations,
    atmStrike: extRows ? derivedStrikes[Math.floor(derivedStrikes.length / 2)] ?? 100 : atmStrike,
  };
}
