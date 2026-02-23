import type { ExportRow } from '@core/types';
import { findStringColumn, numericColumns } from '@core/data';

export interface SCurveDatum {
  year: number;
  adoption: number;
}

export interface PhaseRegion {
  label: string;
  adoptionStart: number;
  adoptionEnd: number;
}

/** Logistic / sigmoid function: 100 / (1 + e^(-k*(x - x0))) */
function sigmoid(x: number, k = 0.6, x0 = 10): number {
  return 100 / (1 + Math.exp(-k * (x - x0)));
}

/** 40 evenly-spaced points along the S-curve from year 0 to 20 */
export const scurveData: SCurveDatum[] = Array.from({ length: 41 }, (_, i) => {
  const year = (i / 40) * 20;
  return { year, adoption: sigmoid(year) };
});

/** Phase boundaries mapped to adoption thresholds */
export const phases: PhaseRegion[] = [
  { label: 'Innovators', adoptionStart: 0, adoptionEnd: 2.5 },
  { label: 'Early Adopters', adoptionStart: 2.5, adoptionEnd: 16 },
  { label: 'Early Majority', adoptionStart: 16, adoptionEnd: 50 },
  { label: 'Late Majority', adoptionStart: 50, adoptionEnd: 84 },
  { label: 'Laggards', adoptionStart: 84, adoptionEnd: 100 },
];

/** Find the year at which adoption crosses a threshold */
export function yearAtAdoption(threshold: number): number {
  for (let i = 1; i < scurveData.length; i++) {
    const prev = scurveData[i - 1];
    const curr = scurveData[i];
    if (prev.adoption <= threshold && curr.adoption >= threshold) {
      // Linear interpolation
      const t = (threshold - prev.adoption) / (curr.adoption - prev.adoption);
      return prev.year + t * (curr.year - prev.year);
    }
  }
  return scurveData[scurveData.length - 1].year;
}

/** Phase boundary years (used for vertical dashed lines) */
export const phaseBoundaryYears: number[] = [2.5, 16, 50, 84].map(yearAtAdoption);

export const getYear = (d: SCurveDatum) => d.year;
export const getAdoption = (d: SCurveDatum) => d.adoption;

export function toExportRows(): ExportRow[] {
  return scurveData.map((d) => ({
    'Year': Math.round(d.year * 10) / 10,
    'Adoption (%)': Math.round(d.adoption * 10) / 10,
  }));
}

export function fromExportRows(rows: ExportRow[]): SCurveDatum[] {
  if (!rows.length) return [];
  const numCols = numericColumns(rows);
  const strCol = findStringColumn(rows);
  if (numCols.length < 2) return [];
  return rows.map(row => ({

    year: Number(row[numCols[0]] ?? 0),
    adoption: Number(row[numCols[1]] ?? 0),

  } as SCurveDatum));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : scurveData;

  function yearAtAdoptionFromData(threshold: number): number {
    for (let i = 1; i < data.length; i++) {
      const prev = data[i - 1];
      const curr = data[i];
      if (prev.adoption <= threshold && curr.adoption >= threshold) {
        const t = (threshold - prev.adoption) / (curr.adoption - prev.adoption);
        return prev.year + t * (curr.year - prev.year);
      }
    }
    return data[data.length - 1]?.year ?? 0;
  }

  const resolvedPhaseBoundaryYears = extRows
    ? [2.5, 16, 50, 84].map(yearAtAdoptionFromData)
    : phaseBoundaryYears;

  return {
    scurveData: data,
    phases,
    phaseBoundaryYears: resolvedPhaseBoundaryYears,
    yearAtAdoption: extRows ? yearAtAdoptionFromData : yearAtAdoption,
  };
}
