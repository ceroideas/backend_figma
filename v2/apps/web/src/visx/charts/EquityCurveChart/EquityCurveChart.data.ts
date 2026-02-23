import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn, isDateColumn } from '@core/data';
import { padDomain } from '@core/utils/domainPad';

export interface EquityDatum {
  date: Date;
  label: string;
  nav: number;        // Net Asset Value
  drawdown: number;   // Drawdown percentage (negative or zero)
}

/** Generate 36 monthly data points: portfolio growing from $100K to ~$180K with drawdowns */
function generateEquityData(): EquityDatum[] {
  const data: EquityDatum[] = [];
  let nav = 100000;
  let peak = nav;

  const monthlyReturns = [
    0.025, 0.018, -0.012, 0.032, 0.015, -0.035,
    0.028, 0.022, 0.010, -0.048, -0.065, 0.038,
    0.042, 0.019, 0.025, -0.018, 0.030, 0.012,
    -0.028, -0.042, 0.055, 0.035, 0.020, 0.015,
    0.028, -0.015, 0.022, 0.018, -0.058, -0.082,
    0.065, 0.048, 0.032, 0.025, 0.018, 0.022,
  ];

  for (let i = 0; i < 36; i++) {
    const year = 2023 + Math.floor(i / 12);
    const month = (i % 12);
    const date = new Date(year, month, 1);
    const label = `${year}-${String(month + 1).padStart(2, '0')}`;

    nav = nav * (1 + monthlyReturns[i]);
    peak = Math.max(peak, nav);
    const drawdown = ((nav - peak) / peak) * 100;

    data.push({
      date,
      label,
      nav: Math.round(nav),
      drawdown: Math.round(drawdown * 100) / 100,
    });
  }

  return data;
}

export const equityData: EquityDatum[] = generateEquityData();

export const getDate = (d: EquityDatum) => d.date;
export const getNav = (d: EquityDatum) => d.nav;
export const getDrawdown = (d: EquityDatum) => d.drawdown;

export function toExportRows(): ExportRow[] {
  return equityData.map((d) => ({
    Date: d.label,
    'NAV ($)': d.nav,
    'Drawdown (%)': d.drawdown,
  }));
}

export function fromExportRows(rows: ExportRow[]): EquityDatum[] {
  if (!rows.length) return [];
  const keys = Object.keys(rows[0]);

  // Find date/label column
  const dateCol = keys.find((k) => isDateColumn(rows, k))
    ?? findStringColumn(rows, ['date', 'month', 'period', 'time', 'label'])
    ?? keys[0];

  // Find NAV column
  const navCol = findNumericColumn(rows, ['nav', 'value', 'portfolio', 'equity', 'balance', 'net asset'])
    ?? keys.find((k) => typeof rows[0][k] === 'number') ?? keys[1];

  // Find drawdown column
  const ddCol = findNumericColumn(rows, ['drawdown', 'dd', 'decline', 'loss'])
    ?? keys.find((k) => k !== navCol && typeof rows[0][k] === 'number') ?? keys[2];

  return rows.map((row) => {
    const rawDate = String(row[dateCol] ?? '');
    const parsed = new Date(rawDate);
    const date = isNaN(parsed.getTime()) ? new Date() : parsed;
    return {
      date,
      label: rawDate,
      nav: Number(row[navCol] ?? 0) || 0,
      drawdown: Number(row[ddCol] ?? 0) || 0,
    };
  });
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : equityData;
  const allNav = data.map(getNav);
  const allDrawdown = data.map(getDrawdown);
  const navMin = Math.min(...allNav);
  const navMax = Math.max(...allNav);
  const ddMin = Math.min(...allDrawdown);
  return {
    equityData: data,
    xDomain: [data[0]?.date ?? new Date(), data[data.length - 1]?.date ?? new Date()] as [Date, Date],
    navDomain: padDomain(navMin, navMax, 0.05),
    drawdownDomain: [ddMin * 1.2, 0] as [number, number],
  };
}
