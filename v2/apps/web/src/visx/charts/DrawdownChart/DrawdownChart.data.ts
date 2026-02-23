import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn, findColumn, isDateColumn } from '@core/data';

export interface DrawdownDatum {
  date: Date;
  label: string;
  drawdown: number;    // Percentage (negative or zero)
  isMaxDrawdown: boolean;
}

/** Generate 60 monthly drawdown values over 5 years with a max drawdown of ~-22% */
function generateDrawdownData(): DrawdownDatum[] {
  const data: DrawdownDatum[] = [];

  // Monthly returns that produce realistic drawdown patterns
  const monthlyReturns = [
    // Year 1: gradual growth with small dip
    0.02, 0.015, -0.005, 0.018, 0.012, -0.025,
    -0.015, 0.030, 0.022, 0.018, 0.008, 0.015,
    // Year 2: deeper drawdown mid-year
    0.020, 0.010, -0.030, -0.045, -0.060, -0.035,
    0.040, 0.035, 0.025, 0.020, 0.015, 0.018,
    // Year 3: recovery and new highs, then correction
    0.025, 0.018, 0.022, 0.012, -0.010, -0.015,
    0.020, 0.015, 0.028, 0.010, -0.008, 0.022,
    // Year 4: max drawdown event
    0.015, 0.010, -0.020, -0.055, -0.080, -0.068,
    -0.025, 0.045, 0.058, 0.040, 0.032, 0.025,
    // Year 5: recovery
    0.022, 0.018, 0.015, -0.012, -0.008, 0.020,
    0.025, 0.018, 0.012, 0.015, 0.008, 0.020,
  ];

  let nav = 100;
  let peak = nav;

  for (let i = 0; i < 60; i++) {
    const year = 2021 + Math.floor(i / 12);
    const month = (i % 12);
    const date = new Date(year, month, 1);
    const label = `${year}-${String(month + 1).padStart(2, '0')}`;

    nav = nav * (1 + monthlyReturns[i]);
    peak = Math.max(peak, nav);
    const drawdown = ((nav - peak) / peak) * 100;

    data.push({
      date,
      label,
      drawdown: Math.round(drawdown * 100) / 100,
      isMaxDrawdown: false,
    });
  }

  // Find and mark max drawdown point
  let maxDdIdx = 0;
  let maxDdVal = 0;
  data.forEach((d, i) => {
    if (d.drawdown < maxDdVal) {
      maxDdVal = d.drawdown;
      maxDdIdx = i;
    }
  });
  data[maxDdIdx].isMaxDrawdown = true;

  // Mark the max drawdown zone (contiguous drawdown period containing the max)
  // Find the start of this drawdown period (last time drawdown was 0 before max)
  let zoneStart = maxDdIdx;
  for (let i = maxDdIdx; i >= 0; i--) {
    if (data[i].drawdown === 0) { zoneStart = i; break; }
    if (i === 0) zoneStart = 0;
  }
  // Find end of this drawdown period (next time drawdown reaches 0 or close after max)
  let zoneEnd = maxDdIdx;
  for (let i = maxDdIdx; i < data.length; i++) {
    if (data[i].drawdown >= -0.5) { zoneEnd = i; break; }
    if (i === data.length - 1) zoneEnd = i;
  }

  return data;
}

export const drawdownData: DrawdownDatum[] = generateDrawdownData();

export const getDate = (d: DrawdownDatum) => d.date;
export const getDrawdown = (d: DrawdownDatum) => d.drawdown;

export const maxDrawdownPoint = drawdownData.find((d) => d.isMaxDrawdown)!;

export const xDomain: [Date, Date] = [drawdownData[0].date, drawdownData[drawdownData.length - 1].date];

const minDrawdown = Math.min(...drawdownData.map(getDrawdown));
export const yDomain: [number, number] = [minDrawdown * 1.15, 1]; // 0% at top, negative going down

// Find the max drawdown zone indices for darker fill
function findMaxDrawdownZone(): { start: number; end: number } {
  const maxIdx = drawdownData.findIndex((d) => d.isMaxDrawdown);
  let start = maxIdx;
  for (let i = maxIdx; i >= 0; i--) {
    if (drawdownData[i].drawdown >= -0.1) { start = i; break; }
    if (i === 0) start = 0;
  }
  let end = maxIdx;
  for (let i = maxIdx; i < drawdownData.length; i++) {
    if (drawdownData[i].drawdown >= -0.5 && i > maxIdx) { end = i; break; }
    if (i === drawdownData.length - 1) end = i;
  }
  return { start, end };
}

export const maxDrawdownZone = findMaxDrawdownZone();
export const maxDrawdownZoneData = drawdownData.slice(maxDrawdownZone.start, maxDrawdownZone.end + 1);

export function toExportRows(): ExportRow[] {
  return drawdownData.map((d) => ({
    Date: d.label,
    'Drawdown (%)': d.drawdown,
    'Max Drawdown': d.isMaxDrawdown ? 'Yes' : '',
  }));
}

export function fromExportRows(rows: ExportRow[]): DrawdownDatum[] {
  if (!rows.length) return [];
  const keys = Object.keys(rows[0]);
  const dateCol = keys.find(k => isDateColumn(rows, k)) ?? findStringColumn(rows, ['date', 'month', 'period', 'time']);
  const ddCol = findNumericColumn(rows, ['drawdown', 'decline', 'loss', 'dd', 'pct', 'percent']);
  const maxCol = findColumn(rows, ['max', 'maximum', 'max drawdown', 'is max', 'ismax']);

  return rows.map(row => {
    const rawDate = dateCol ? String(row[dateCol] ?? '') : '';
    const parsed = new Date(rawDate);
    const date = isNaN(parsed.getTime()) ? new Date() : parsed;
    const label = rawDate || date.toISOString().slice(0, 7);
    const drawdown = ddCol ? Number(row[ddCol]) || 0 : 0;
    const isMax = maxCol ? String(row[maxCol] ?? '').toLowerCase() === 'yes' : false;
    return { date, label, drawdown, isMaxDrawdown: isMax };
  });
}

export function resolveData(extRows?: ExportRow[]) {
  let data = extRows ? fromExportRows(extRows) : drawdownData;

  // If no explicit isMaxDrawdown flag, compute it
  if (!data.some(d => d.isMaxDrawdown) && data.length > 0) {
    let minVal = 0;
    let minIdx = 0;
    data.forEach((d, i) => {
      if (d.drawdown < minVal) { minVal = d.drawdown; minIdx = i; }
    });
    data = data.map((d, i) => ({ ...d, isMaxDrawdown: i === minIdx }));
  }

  const maxDdPt = data.find(d => d.isMaxDrawdown) ?? data[0];
  const maxIdx = data.indexOf(maxDdPt);

  // Recompute max drawdown zone
  let zStart = maxIdx;
  for (let i = maxIdx; i >= 0; i--) {
    if (data[i].drawdown >= -0.1) { zStart = i; break; }
    if (i === 0) zStart = 0;
  }
  let zEnd = maxIdx;
  for (let i = maxIdx; i < data.length; i++) {
    if (data[i].drawdown >= -0.5 && i > maxIdx) { zEnd = i; break; }
    if (i === data.length - 1) zEnd = i;
  }

  const minDd = Math.min(...data.map(getDrawdown));
  return {
    drawdownData: data,
    maxDrawdownPoint: maxDdPt,
    xDomain: [data[0].date, data[data.length - 1].date] as [Date, Date],
    yDomain: [minDd * 1.15, 1] as [number, number],
    maxDrawdownZoneData: data.slice(zStart, zEnd + 1),
  };
}
