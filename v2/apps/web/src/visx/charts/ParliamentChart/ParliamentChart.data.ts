import type { ExportRow } from '@core/types';
import { tokens } from '@core/theme/tokens';
import { findStringColumn, findNumericColumn } from '@core/data';

export interface PartyDatum {
  party: string;
  seats: number;
  color: string;
}

/** Five parties totalling 100 seats. */
export const partyData: PartyDatum[] = [
  { party: 'Progressive Alliance', seats: 35, color: tokens.colors.series.blue },
  { party: 'Centre Democrats', seats: 25, color: tokens.colors.series.teal },
  { party: 'Green Coalition', seats: 18, color: tokens.colors.series.emerald },
  { party: 'Liberal Union', seats: 14, color: tokens.colors.series.amber },
  { party: 'National Front', seats: 8, color: tokens.colors.series.red },
];

export const totalSeats = partyData.reduce((s, p) => s + p.seats, 0);

export interface SeatPosition {
  x: number;
  y: number;
  party: string;
  color: string;
  index: number; // global seat index
}

/**
 * Compute semicircle seat positions.
 * Seats are arranged in concentric arcs from inner to outer radius,
 * distributed proportionally across arcs.
 */
function computeSeats(): SeatPosition[] {
  const seats: SeatPosition[] = [];

  // We use normalised coordinates [0,1] x [0,1], then scale in the component.
  // Semicircle centered at (0.5, 1.0) opening upward.
  const numRows = 5;
  const innerRadius = 0.25;
  const outerRadius = 0.92;
  const rowGap = (outerRadius - innerRadius) / numRows;

  // Distribute seats across rows so outer rows get more seats.
  // Seats per row proportional to radius (arc length = pi * r).
  const rowRadii = Array.from({ length: numRows }, (_, i) => innerRadius + rowGap * (i + 0.5));
  const totalArc = rowRadii.reduce((s, r) => s + r, 0);
  const seatsPerRow = rowRadii.map((r) => Math.round((r / totalArc) * totalSeats));

  // Adjust rounding so total matches
  let diff = totalSeats - seatsPerRow.reduce((a, b) => a + b, 0);
  for (let i = seatsPerRow.length - 1; diff !== 0; i = (i - 1 + seatsPerRow.length) % seatsPerRow.length) {
    const step = diff > 0 ? 1 : -1;
    seatsPerRow[i] += step;
    diff -= step;
  }

  // Build flat seat list from party data
  const flatPartySeats: { party: string; color: string }[] = [];
  for (const p of partyData) {
    for (let i = 0; i < p.seats; i++) {
      flatPartySeats.push({ party: p.party, color: p.color });
    }
  }

  let seatIdx = 0;
  for (let row = 0; row < numRows; row++) {
    const r = rowRadii[row];
    const n = seatsPerRow[row];
    for (let j = 0; j < n; j++) {
      // Angle from pi (left) to 0 (right) — semicircle opening up
      const angle = Math.PI - (j / (n - 1 || 1)) * Math.PI;
      const x = 0.5 + r * Math.cos(angle);
      const y = 1.0 - r * Math.sin(angle);

      if (seatIdx < flatPartySeats.length) {
        seats.push({
          x,
          y,
          party: flatPartySeats[seatIdx].party,
          color: flatPartySeats[seatIdx].color,
          index: seatIdx,
        });
      }
      seatIdx++;
    }
  }

  return seats;
}

export const seatPositions: SeatPosition[] = computeSeats();

export function toExportRows(): ExportRow[] {
  return partyData.map((p) => ({
    Party: p.party,
    Seats: p.seats,
    Percentage: Math.round((p.seats / totalSeats) * 1000) / 10,
  }));
}

export function fromExportRows(rows: ExportRow[]): PartyDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['party']);
  const valueKey = findNumericColumn(rows, ['seats']);
  if (!labelKey || !valueKey) return [];
  return rows.map(row => ({
    party: String(row[labelKey] ?? ''),
    seats: Number(row[valueKey] ?? 0) || 0,
    color: '',
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : partyData;
  return {
    partyData: data,
    totalSeats: data.reduce((s, p) => s + p.seats, 0),
  };
}
