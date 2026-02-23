import type { ExportRow } from '@core/types';
import { findColumn, findStringColumn } from '@core/data';
import { formatCompact } from '@core/utils';

export interface KPIDatum {
  label: string;
  value: string;
  rawValue: number;
  changePct: number;
  /** Whether an increase is good for this KPI */
  increaseIsGood: boolean;
  sparkline: number[];
  target: number;
  unit: string;
}

export const kpiData: KPIDatum[] = [
  {
    label: 'Revenue',
    value: '$4.2M',
    rawValue: 4200000,
    changePct: 12,
    increaseIsGood: true,
    sparkline: [2.8, 3.0, 2.9, 3.2, 3.4, 3.1, 3.5, 3.7, 3.6, 3.9, 4.0, 4.2],
    target: 4500000,
    unit: '$M',
  },
  {
    label: 'Customers',
    value: '1,847',
    rawValue: 1847,
    changePct: 8,
    increaseIsGood: true,
    sparkline: [1200, 1280, 1350, 1400, 1450, 1520, 1580, 1630, 1700, 1750, 1800, 1847],
    target: 2000,
    unit: '',
  },
  {
    label: 'NPS',
    value: '72',
    rawValue: 72,
    changePct: -3,
    increaseIsGood: true,
    sparkline: [68, 70, 73, 75, 74, 76, 78, 77, 75, 74, 73, 72],
    target: 80,
    unit: '',
  },
  {
    label: 'Churn',
    value: '2.1%',
    rawValue: 2.1,
    changePct: -0.5,
    increaseIsGood: false,
    sparkline: [3.2, 3.0, 2.8, 2.9, 2.7, 2.6, 2.5, 2.4, 2.3, 2.2, 2.1, 2.1],
    target: 1.5,
    unit: '%',
  },
];

export function toExportRows(): ExportRow[] {
  return kpiData.map((d) => ({
    Metric: d.label,
    Value: d.value,
    'Change (%)': d.changePct,
    Target: d.target,
    Status: isPositiveDelta(d) ? 'Positive' : 'Negative',
  }));
}

export function isPositiveDelta(kpi: KPIDatum): boolean {
  if (kpi.increaseIsGood) return kpi.changePct >= 0;
  return kpi.changePct <= 0;
}

/** Parse a possibly-formatted string like "$4.2M", "2.1%", "1,847" into a number. */
function parseNumericString(v: unknown): number {
  if (typeof v === 'number') return v;
  if (typeof v !== 'string' || v === '') return 0;
  let s = v.trim();
  // Strip currency symbols and commas
  s = s.replace(/[$€£¥,]/g, '');
  // Detect and strip trailing % (mark for later)
  const hasPct = s.endsWith('%');
  if (hasPct) s = s.slice(0, -1).trim();
  // Handle K/M/B/T suffixes
  const suffixMatch = s.match(/^([+-]?\d+\.?\d*)\s*([kKmMbBtT])$/);
  if (suffixMatch) {
    const num = parseFloat(suffixMatch[1]);
    const suffix = suffixMatch[2].toUpperCase();
    const multiplier = suffix === 'K' ? 1e3 : suffix === 'M' ? 1e6 : suffix === 'B' ? 1e9 : suffix === 'T' ? 1e12 : 1;
    return num * multiplier;
  }
  const parsed = parseFloat(s);
  return isNaN(parsed) ? 0 : parsed;
}

/** Generate a synthetic 12-point sparkline from a final value and percent change. */
function synthesizeSparkline(endValue: number, changePct: number): number[] {
  if (endValue === 0) return [];
  const points = 12;
  const startValue = endValue / (1 + changePct / 100);
  const range = endValue - startValue;
  const spark: number[] = [];
  for (let i = 0; i < points; i++) {
    const t = i / (points - 1);
    // Smooth interpolation with slight noise
    const noise = (Math.sin(i * 2.7) * 0.03 + Math.cos(i * 1.3) * 0.02) * Math.abs(endValue);
    spark.push(startValue + range * t + noise);
  }
  // Ensure last point is exactly endValue
  spark[points - 1] = endValue;
  return spark;
}

const NEGATIVE_KEYWORDS = [
  'churn', 'crime', 'cost', 'debt', 'error', 'attrition',
  'unemployment', 'poverty', 'mortality', 'accident', 'complaint',
  'defect', 'waste', 'loss', 'delay', 'absence', 'turnover',
];

const isNum = (v: string | number) => typeof v === 'number' || (typeof v === 'string' && v !== '' && !isNaN(Number(v)));

export function fromExportRows(rows: ExportRow[]): KPIDatum[] {
  if (!rows.length) return [];

  const labelKey = findStringColumn(rows, [
    'label', 'name', 'category', 'item', 'title', 'metric', 'kpi', 'indicator',
  ]);
  if (!labelKey) return [];

  const valueKey = findColumn(rows, [
    'value', 'amount', 'current', 'actual', 'metric value', 'result', 'total',
  ], isNum);
  const changeKey = findColumn(rows, [
    'change', 'change (%)', 'change_pct', 'changepct', 'delta', 'growth', 'trend', 'yoy', 'mom',
  ], isNum);
  const targetKey = findColumn(rows, [
    'target', 'goal', 'benchmark', 'objective', 'plan', 'budget',
  ], isNum);
  const unitKey = findColumn(rows, ['unit', 'units', 'currency', 'symbol']);

  return rows.map(row => {
    const label = String(row[labelKey] ?? '');
    const rawValue = valueKey ? parseNumericString(row[valueKey]) : 0;
    const changePct = changeKey ? parseNumericString(row[changeKey]) : 0;
    const target = targetKey ? parseNumericString(row[targetKey]) : 0;
    // Detect unit from explicit column, or infer from value string
    let unit = unitKey ? String(row[unitKey] ?? '') : '';
    if (!unit && valueKey) {
      const raw = String(row[valueKey] ?? '');
      if (raw.startsWith('$')) unit = '$';
      else if (raw.startsWith('€')) unit = '€';
      else if (raw.startsWith('£')) unit = '£';
      else if (raw.endsWith('%')) unit = '%';
    }

    // Format the display value
    const value = unit === '%'
      ? `${rawValue}%`
      : unit === '$' || unit.toLowerCase() === 'usd'
        ? `$${formatCompact(rawValue)}`
        : unit === '€' || unit.toLowerCase() === 'eur'
          ? `€${formatCompact(rawValue)}`
          : unit === '£' || unit.toLowerCase() === 'gbp'
            ? `£${formatCompact(rawValue)}`
            : formatCompact(rawValue);

    // Infer whether increase is good from label
    const lowerLabel = label.toLowerCase();
    const increaseIsGood = !NEGATIVE_KEYWORDS.some(kw => lowerLabel.includes(kw));

    return {
      label,
      value,
      rawValue,
      changePct,
      increaseIsGood,
      sparkline: synthesizeSparkline(rawValue, changePct),
      target,
      unit,
    };
  });
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : kpiData;
  return {
    kpiData: data,
  };
}
