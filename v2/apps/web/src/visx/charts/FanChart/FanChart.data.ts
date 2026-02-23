import type { ExportRow } from '@core/types';
import { padDomainFromZero } from '@core/utils/domainPad';
import { findColumn } from '@core/data';

export interface FanDatum {
  date: Date;
  label: string;
  actual?: number;
  median?: number;
  band1Low?: number;
  band1High?: number;
  band2Low?: number;
  band2High?: number;
  band3Low?: number;
  band3High?: number;
}

export interface FanDataSet {
  historyData: FanDatum[];
  forecastData: FanDatum[];
  allData: FanDatum[];
  forecastBoundary: Date;
  xDomain: [Date, Date];
  yDomain: [number, number];
}

/* ── helpers ─────────────────────────────────────────────────────────── */

function q(year: number, quarter: number): Date {
  return new Date(Date.UTC(year, (quarter - 1) * 3, 1));
}

function ql(year: number, quarter: number): string {
  return `Q${quarter}'${String(year).slice(2)}`;
}

/* ── historical data (Q1 2023 – Q4 2024, 8 quarters) ────────────────── */

const historyActuals = [
  45_200, 47_800, 49_100, 51_500,
  55_000, 58_200, 63_400, 72_000,
];

export const historyData: FanDatum[] = historyActuals.map((v, i) => {
  const year = 2023 + Math.floor(i / 4);
  const quarter = (i % 4) + 1;
  return {
    date: q(year, quarter),
    label: ql(year, quarter),
    actual: v,
  };
});

/* ── forecast data (Q1 2025 – Q4 2027, 12 quarters) ─────────────────── */

const forecastMedians = [
  75_000, 78_500, 82_000, 85_800,
  89_500, 93_000, 96_800, 100_500,
  104_000, 108_000, 112_000, 116_500,
];

// Start forecast from the last historical point so there's no visual gap
const lastActual = historyActuals[historyActuals.length - 1];

const forecastPoints: FanDatum[] = forecastMedians.map((median, i) => {
  const year = 2025 + Math.floor(i / 4);
  const quarter = (i % 4) + 1;

  // Bands widen over time: spread factor grows from ~0.4 to 1.0
  const t = (i + 1) / forecastMedians.length;
  const spread = 0.35 + t * 0.65;

  const s1 = 0.08 * spread; // ~+-8 % at full width
  const s2 = 0.16 * spread; // ~+-16 %
  const s3 = 0.25 * spread; // ~+-25 %

  return {
    date: q(year, quarter),
    label: ql(year, quarter),
    median,
    band1Low: Math.round(median * (1 - s1)),
    band1High: Math.round(median * (1 + s1)),
    band2Low: Math.round(median * (1 - s2)),
    band2High: Math.round(median * (1 + s2)),
    band3Low: Math.round(median * (1 - s3)),
    band3High: Math.round(median * (1 + s3)),
  };
});

// Prepend the boundary point (last actual) with zero spread so bands connect
export const forecastData: FanDatum[] = [
  {
    date: q(2024, 4),
    label: ql(2024, 4),
    median: lastActual,
    band1Low: lastActual,
    band1High: lastActual,
    band2Low: lastActual,
    band2High: lastActual,
    band3Low: lastActual,
    band3High: lastActual,
  },
  ...forecastPoints,
];

/* ── combined ────────────────────────────────────────────────────────── */

export const allData: FanDatum[] = [...historyData, ...forecastData];

export const forecastBoundary: Date = historyData[historyData.length - 1].date;

export const xDomain: [Date, Date] = [
  allData[0].date,
  allData[allData.length - 1].date,
];

const allValues = [
  ...historyActuals,
  ...forecastData.flatMap((d) => [d.band3Low!, d.band3High!]),
];
export const yDomain: [number, number] = padDomainFromZero(Math.max(...allValues), 0.1);

/* ── quarter label parser ─────────────────────────────────────────────── */

function parseQuarterLabel(label: string): Date {
  const match = label.match(/Q(\d)['']?(\d{2,4})/i);
  if (!match) return new Date(NaN);
  const quarter = parseInt(match[1]);
  let year = parseInt(match[2]);
  if (year < 100) year += 2000;
  return new Date(Date.UTC(year, (quarter - 1) * 3, 1));
}

/* ── column finder (uses shared rowMapping utility) ──────────────────── */

function num(row: ExportRow, key: string | null): number | undefined {
  if (!key || row[key] == null) return undefined;
  const v = Number(row[key]);
  return isNaN(v) ? undefined : v;
}

/* ── default dataset ─────────────────────────────────────────────────── */

export const defaultDataSet: FanDataSet = {
  historyData,
  forecastData,
  allData,
  forecastBoundary,
  xDomain,
  yDomain,
};

/* ── export helper ───────────────────────────────────────────────────── */

export function toExportRows(): ExportRow[] {
  return allData.map((d) => ({
    Quarter: d.label,
    ...(d.actual != null ? { Actual: d.actual } : {}),
    ...(d.median != null
      ? {
          Median: d.median,
          'Band1 Low': d.band1Low!,
          'Band1 High': d.band1High!,
          'Band2 Low': d.band2Low!,
          'Band2 High': d.band2High!,
          'Band3 Low': d.band3Low!,
          'Band3 High': d.band3High!,
        }
      : {}),
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  return extRows ? fromExportRows(extRows) : defaultDataSet;
}

/** Parse a label into a Date — supports Q1'23, 2023, 2023-Q1, Jan 2023, etc. */
function parseDateLabel(label: string): Date {
  // Quarter format: Q1'23, Q2 2024, 2024-Q3, etc.
  const qMatch = label.match(/Q(\d)[\s''-]*(\d{2,4})/i) || label.match(/(\d{2,4})[\s-]*Q(\d)/i);
  if (qMatch) {
    const parts = label.match(/Q(\d)/i) ? [label.match(/Q(\d)/i)![1], label.match(/(\d{2,4})/)?.[1]] : null;
    if (parts && parts[0] && parts[1]) {
      const quarter = parseInt(parts[0]);
      let year = parseInt(parts[1]);
      if (year < 100) year += 2000;
      return new Date(Date.UTC(year, (quarter - 1) * 3, 1));
    }
  }
  // Pure year: 2023, 2024, etc.
  const yearMatch = label.match(/^(\d{4})$/);
  if (yearMatch) return new Date(Date.UTC(parseInt(yearMatch[1]), 0, 1));
  // ISO date or other parseable format
  const d = new Date(label);
  if (!isNaN(d.getTime())) return d;
  // Fallback to the old quarter parser
  return parseQuarterLabel(label);
}

function formatBridgeLabel(d: Date): string {
  const month = d.getMonth();
  if (month === 0 && d.getDate() === 1) return String(d.getFullYear());
  const qNum = Math.floor(month / 3) + 1;
  return `Q${qNum}'${String(d.getFullYear()).slice(2)}`;
}

export function fromExportRows(rows: ExportRow[]): FanDataSet {
  if (!rows.length) return defaultDataSet;

  const labelKey = findColumn(rows, ['quarter', 'label', 'name', 'period', 'date', 'year']);
  if (!labelKey) return defaultDataSet;

  const actualKey = findColumn(rows, ['actual', 'value', 'sales', 'revenue']);
  const medianKey = findColumn(rows, ['median', 'forecast', 'projected', 'prediction']);
  const b1LowKey = findColumn(rows, ['band1 low', 'band1low', 'band1_low']);
  const b1HighKey = findColumn(rows, ['band1 high', 'band1high', 'band1_high']);
  const b2LowKey = findColumn(rows, ['band2 low', 'band2low', 'band2_low']);
  const b2HighKey = findColumn(rows, ['band2 high', 'band2high', 'band2_high']);
  const b3LowKey = findColumn(rows, ['band3 low', 'band3low', 'band3_low']);
  const b3HighKey = findColumn(rows, ['band3 high', 'band3high', 'band3_high']);

  // If there's no separate actual vs median columns, try to detect from
  // a "type" column or infer from which rows have band data
  const typeKey = findColumn(rows, ['type', 'series', 'category']);
  const hasBands = b1LowKey || b1HighKey;

  const allParsed: FanDatum[] = rows.map((row, i) => {
    const label = String(row[labelKey] ?? '');
    const date = parseDateLabel(label);

    let actual = num(row, actualKey);
    let median = num(row, medianKey);

    // If we have a type column, use it to classify rows
    if (typeKey) {
      const type = String(row[typeKey] ?? '').toLowerCase();
      if (type.includes('actual') || type.includes('historical') || type.includes('history')) {
        if (!actual && median) { actual = median; median = undefined; }
      }
      if (type.includes('forecast') || type.includes('projected') || type.includes('prediction')) {
        if (!median && actual) { median = actual; actual = undefined; }
      }
    }

    // If no separate actual/median columns exist and no type column,
    // use a single value column — first rows with no band data = actual
    if (!medianKey && !typeKey && actualKey) {
      // Will be reclassified below
    }

    return {
      date,
      label,
      actual,
      median,
      band1Low: num(row, b1LowKey),
      band1High: num(row, b1HighKey),
      band2Low: num(row, b2LowKey),
      band2High: num(row, b2HighKey),
      band3Low: num(row, b3LowKey),
      band3High: num(row, b3HighKey),
    };
  });

  // If no median column was found, try to split actual-only data into
  // history + forecast based on a "forecast" flag or by position
  if (!medianKey && !typeKey) {
    // Look for a forecast flag column
    const flagKey = findColumn(rows, ['forecast', 'isForecast', 'is_forecast', 'projected']);
    if (flagKey) {
      for (let i = 0; i < allParsed.length; i++) {
        const val = String(rows[i][flagKey] ?? '').toLowerCase();
        if (val === 'true' || val === 'yes' || val === '1' || val === 'forecast') {
          allParsed[i].median = allParsed[i].actual;
          allParsed[i].actual = undefined;
        }
      }
    }
  }

  let history = allParsed.filter((d) => d.actual != null);
  let forecast = allParsed.filter((d) => d.median != null);

  // Auto-generate confidence bands when forecast has medians but no band data
  if (forecast.length > 0 && !hasBands) {
    // Create a boundary point from the last history value
    const lastActual = history.length > 0 ? history[history.length - 1].actual! : forecast[0].median!;
    const boundaryDatum = history.length > 0 ? history[history.length - 1] : forecast[0];

    const enriched: FanDatum[] = forecast.map((d, i) => {
      const m = d.median!;
      // Bands widen progressively over the forecast horizon
      const t = (i + 1) / forecast.length;
      const spread = 0.3 + t * 0.7;
      const s1 = 0.08 * spread;
      const s2 = 0.16 * spread;
      const s3 = 0.25 * spread;
      return {
        ...d,
        band1Low: Math.round(m * (1 - s1)),
        band1High: Math.round(m * (1 + s1)),
        band2Low: Math.round(m * (1 - s2)),
        band2High: Math.round(m * (1 + s2)),
        band3Low: Math.round(m * (1 - s3)),
        band3High: Math.round(m * (1 + s3)),
      };
    });

    // Add boundary point so bands connect to the history line
    if (history.length > 0 && !forecast.some(d => d.date.getTime() === boundaryDatum.date.getTime())) {
      enriched.unshift({
        date: boundaryDatum.date,
        label: boundaryDatum.label,
        median: lastActual,
        band1Low: lastActual,
        band1High: lastActual,
        band2Low: lastActual,
        band2High: lastActual,
        band3Low: lastActual,
        band3High: lastActual,
      });
    }

    // Bridge any time gap between the last actual and first forecast point.
    // Without this, yearly data like actuals [2020..2022] + forecast [2024..2030]
    // creates a visible gap because the forecast jumps from the boundary (2022)
    // directly to 2024 with no point at 2023.
    if (enriched.length >= 2) {
      const boundaryTime = enriched[0].date.getTime();
      const firstForecastTime = enriched[1].date.getTime();
      // Detect the typical step size from forecast data
      const forecastStep = enriched.length >= 3
        ? enriched[2].date.getTime() - enriched[1].date.getTime()
        : firstForecastTime - boundaryTime;
      const gapSteps = forecastStep > 0
        ? Math.round((firstForecastTime - boundaryTime) / forecastStep)
        : 1;
      if (gapSteps > 1) {
        // Insert interpolated bridge points
        const bridgePoints: FanDatum[] = [];
        for (let s = 1; s < gapSteps; s++) {
          const frac = s / gapSteps;
          const bridgeTime = boundaryTime + s * forecastStep;
          const bridgeDate = new Date(bridgeTime);
          const target = enriched[1];
          const interp = (a: number, b: number) => Math.round(a + (b - a) * frac);
          bridgePoints.push({
            date: bridgeDate,
            label: formatBridgeLabel(bridgeDate),
            median: interp(lastActual, target.median!),
            band1Low: interp(lastActual, target.band1Low!),
            band1High: interp(lastActual, target.band1High!),
            band2Low: interp(lastActual, target.band2Low!),
            band2High: interp(lastActual, target.band2High!),
            band3Low: interp(lastActual, target.band3Low!),
            band3High: interp(lastActual, target.band3High!),
          });
        }
        enriched.splice(1, 0, ...bridgePoints);
      }
    }
    forecast = enriched;
  }

  const combined = [...history, ...forecast.filter(f =>
    !history.some(h => h.date.getTime() === f.date.getTime())
  )].sort((a, b) => a.date.getTime() - b.date.getTime());

  const boundary = history.length > 0 ? history[history.length - 1].date : combined[0].date;

  const allDates = combined.map((d) => d.date.getTime()).filter((t) => !isNaN(t));
  const xDom: [Date, Date] = [
    new Date(Math.min(...allDates)),
    new Date(Math.max(...allDates)),
  ];

  const allValues = [
    ...history.map((d) => d.actual!),
    ...forecast.flatMap((d) =>
      [d.band3Low, d.band3High, d.median].filter((v): v is number => v != null),
    ),
  ];
  const yDom = padDomainFromZero(Math.max(...allValues, 1), 0.1);

  return {
    historyData: history,
    forecastData: forecast,
    allData: combined,
    forecastBoundary: boundary,
    xDomain: xDom,
    yDomain: yDom,
  };
}
