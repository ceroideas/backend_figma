import type { ExportRow } from '@core/types';
import { findStringColumn, numericColumns } from '@core/data';

export interface CohortDatum {
  cohort: string;
  month: number;
  retention: number;
}

const cohortLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * Generate realistic cohort retention data.
 * Each cohort starts at 100% and decays over time.
 * Earlier cohorts have more months of data (triangle shape).
 */
function generateCohortData(): CohortDatum[] {
  const data: CohortDatum[] = [];
  const totalCohorts = 12;

  for (let c = 0; c < totalCohorts; c++) {
    const maxMonths = totalCohorts - c;
    // Each cohort has slightly different decay characteristics
    const baseDecay = 0.82 + Math.sin(c * 0.5) * 0.04;
    let retention = 100;

    for (let m = 0; m < maxMonths; m++) {
      if (m === 0) {
        retention = 100;
      } else {
        // Natural decay with some variation
        const monthDecay = baseDecay + (Math.cos(m * 0.7 + c * 0.3) * 0.03);
        retention = retention * monthDecay;
      }
      data.push({
        cohort: cohortLabels[c],
        month: m,
        retention: Math.round(retention * 10) / 10,
      });
    }
  }

  return data;
}

export const cohortData: CohortDatum[] = generateCohortData();

export const cohorts = cohortLabels;
export const maxMonth = 11;

/** Compute row averages for each cohort */
export function getCohortAverages(): { cohort: string; avg: number }[] {
  return cohorts.map((cohort) => {
    const rows = cohortData.filter((d) => d.cohort === cohort && d.month > 0);
    if (rows.length === 0) return { cohort, avg: 100 };
    const avg = rows.reduce((sum, r) => sum + r.retention, 0) / rows.length;
    return { cohort, avg: Math.round(avg * 10) / 10 };
  });
}

/** Lookup retention value for a specific cohort and month */
export function getRetention(cohort: string, month: number): number | null {
  const d = cohortData.find((item) => item.cohort === cohort && item.month === month);
  return d ? d.retention : null;
}

export function toExportRows(): ExportRow[] {
  return cohorts.map((cohort, ci) => {
    const row: ExportRow = { Cohort: cohort };
    const maxMonths = 12 - ci;
    for (let m = 0; m < 12; m++) {
      const key = `Month ${m}`;
      if (m < maxMonths) {
        const val = getRetention(cohort, m);
        row[key] = val !== null ? `${val}%` : '';
      } else {
        row[key] = '';
      }
    }
    const avg = getCohortAverages().find((a) => a.cohort === cohort);
    row['Avg'] = avg ? `${avg.avg}%` : '';
    return row;
  });
}

export function fromExportRows(rows: ExportRow[]): CohortDatum[] {
  if (!rows.length) return [];

  const strCol = findStringColumn(rows, ['cohort', 'label', 'name', 'group']);
  const numCols = numericColumns(rows);

  // Detect wide format: one row per cohort with multiple month columns
  // Wide format has many numeric columns (e.g. "Month 0", "Month 1", ...)
  // Long format has exactly 2 numeric columns (month index, retention value)
  if (numCols.length > 2) {
    // Wide format: each row is a cohort, each numeric column is a month
    const result: CohortDatum[] = [];
    rows.forEach((row) => {
      const cohortName = strCol ? String(row[strCol] ?? '') : '';
      numCols.forEach((col, monthIdx) => {
        const raw = String(row[col] ?? '');
        if (!raw) return; // skip empty cells (triangle shape)
        const val = parseFloat(raw.replace('%', ''));
        if (!isNaN(val)) {
          result.push({ cohort: cohortName, month: monthIdx, retention: val });
        }
      });
    });
    return result;
  }

  // Long format: each row is a single cell with cohort, month, retention
  return rows.map((row) => ({
    cohort: strCol ? String(row[strCol] ?? '') : '',
    month: Number(row[numCols[0]] ?? 0),
    retention: Number(row[numCols[1]] ?? 0),
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : cohortData;
  const resolvedCohorts = [...new Set(data.map((d) => d.cohort))];
  const resolvedMaxMonth = data.reduce((mx, d) => Math.max(mx, d.month), 0);
  return {
    cohortData: data,
    cohorts: resolvedCohorts,
    maxMonth: resolvedMaxMonth,
  };
}
