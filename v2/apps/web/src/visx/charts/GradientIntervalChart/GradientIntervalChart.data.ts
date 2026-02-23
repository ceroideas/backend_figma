import type { ExportRow } from '@core/types';
import { findColumn, findStringColumn } from '@core/data';

export interface GradientIntervalDatum {
  label: string;
  estimate: number;
  q025: number;
  q10: number;
  q25: number;
  q75: number;
  q90: number;
  q975: number;
}

/** 8 inline rows: "Election Forecast Margins (%)" */
export const gradientIntervalData: GradientIntervalDatum[] = [
  { label: 'Arizona',       estimate: 1.2,  q025: -3.5, q10: -1.8, q25: 0.0,  q75: 2.4,  q90: 4.2,  q975: 5.9 },
  { label: 'Georgia',       estimate: 0.5,  q025: -4.2, q10: -2.3, q25: -0.6, q75: 1.6,  q90: 3.3,  q975: 5.2 },
  { label: 'Michigan',      estimate: 3.8,  q025: -0.5, q10: 1.2,  q25: 2.6,  q75: 5.0,  q90: 6.4,  q975: 8.1 },
  { label: 'Nevada',        estimate: 0.8,  q025: -4.0, q10: -2.0, q25: -0.3, q75: 1.9,  q90: 3.6,  q975: 5.6 },
  { label: 'Pennsylvania',  estimate: 2.1,  q025: -2.2, q10: -0.4, q25: 1.0,  q75: 3.2,  q90: 4.6,  q975: 6.4 },
  { label: 'Wisconsin',     estimate: 3.2,  q025: -1.0, q10: 0.8,  q25: 2.1,  q75: 4.3,  q90: 5.6,  q975: 7.4 },
  { label: 'North Carolina',estimate: -0.5, q025: -5.3, q10: -3.2, q25: -1.7, q75: 0.7,  q90: 2.2,  q975: 4.3 },
  { label: 'Florida',       estimate: -2.1, q025: -7.0, q10: -5.0, q25: -3.3, q75: -0.9, q90: 0.8,  q975: 2.8 },
];

export const getLabel = (d: GradientIntervalDatum) => d.label;
export const getEstimate = (d: GradientIntervalDatum) => d.estimate;

export function toExportRows(): ExportRow[] {
  return gradientIntervalData.map(d => ({
    State: d.label,
    Estimate: d.estimate,
    'Q2.5': d.q025,
    'Q10': d.q10,
    'Q25': d.q25,
    'Q75': d.q75,
    'Q90': d.q90,
    'Q97.5': d.q975,
  }));
}

export function fromExportRows(rows: ExportRow[]): GradientIntervalDatum[] {
  if (!rows.length) return [];
  const labelCol = findStringColumn(rows, ['label', 'name', 'state', 'category', 'item']);
  const estCol = findColumn(rows, ['estimate', 'mean', 'median', 'value', 'point']);
  const q025Col = findColumn(rows, ['q2.5', 'q025', 'p2.5', 'lower95', 'ci_low']);
  const q10Col = findColumn(rows, ['q10', 'p10', 'lower80']);
  const q25Col = findColumn(rows, ['q25', 'p25', 'lower50', 'q1']);
  const q75Col = findColumn(rows, ['q75', 'p75', 'upper50', 'q3']);
  const q90Col = findColumn(rows, ['q90', 'p90', 'upper80']);
  const q975Col = findColumn(rows, ['q97.5', 'q975', 'p97.5', 'upper95', 'ci_high']);
  if (!labelCol || !estCol) return [];

  return rows.map(r => {
    const est = Number(r[estCol]) || 0;
    return {
      label: String(r[labelCol] ?? ''),
      estimate: est,
      q025: q025Col ? Number(r[q025Col]) || est - 4 : est - 4,
      q10: q10Col ? Number(r[q10Col]) || est - 2.5 : est - 2.5,
      q25: q25Col ? Number(r[q25Col]) || est - 1.2 : est - 1.2,
      q75: q75Col ? Number(r[q75Col]) || est + 1.2 : est + 1.2,
      q90: q90Col ? Number(r[q90Col]) || est + 2.5 : est + 2.5,
      q975: q975Col ? Number(r[q975Col]) || est + 4 : est + 4,
    };
  });
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : gradientIntervalData;
  if (!data.length) return { data: gradientIntervalData, xDomain: [-8, 10] as [number, number], yDomain: gradientIntervalData.map(d => d.label) };
  const allVals = data.flatMap(d => [d.q025, d.q975]);
  const xMin = Math.min(...allVals);
  const xMax = Math.max(...allVals);
  const pad = (xMax - xMin) * 0.1;
  return {
    data,
    xDomain: [xMin - pad, xMax + pad] as [number, number],
    yDomain: data.map(d => d.label),
  };
}
