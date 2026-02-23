import type { ExportRow } from '@core/types';
import { analyzeRows } from '@core/data';

export interface AreaBumpDatum {
  period: string;
  entity: string;
  rank: number;
}

export type EntityKey = 'netflix' | 'disney' | 'hbo' | 'amazon' | 'apple';

export const entityKeys: EntityKey[] = ['netflix', 'disney', 'hbo', 'amazon', 'apple'];

export const entityLabels: Record<EntityKey, string> = {
  netflix: 'Netflix',
  disney: 'Disney+',
  hbo: 'HBO Max',
  amazon: 'Amazon Prime',
  apple: 'Apple TV+',
};

export const periods = ['Q1 2023', 'Q2 2023', 'Q3 2023', 'Q4 2023', 'Q1 2024', 'Q2 2024'];

// 5 entities x 6 quarters ranking data (each quarter has unique ranks 1-5)
export const areaBumpData: AreaBumpDatum[] = [
  // Q1 2023
  { period: 'Q1 2023', entity: 'netflix', rank: 1 },
  { period: 'Q1 2023', entity: 'disney', rank: 2 },
  { period: 'Q1 2023', entity: 'hbo', rank: 3 },
  { period: 'Q1 2023', entity: 'amazon', rank: 4 },
  { period: 'Q1 2023', entity: 'apple', rank: 5 },
  // Q2 2023
  { period: 'Q2 2023', entity: 'netflix', rank: 1 },
  { period: 'Q2 2023', entity: 'hbo', rank: 2 },
  { period: 'Q2 2023', entity: 'disney', rank: 3 },
  { period: 'Q2 2023', entity: 'amazon', rank: 4 },
  { period: 'Q2 2023', entity: 'apple', rank: 5 },
  // Q3 2023
  { period: 'Q3 2023', entity: 'disney', rank: 1 },
  { period: 'Q3 2023', entity: 'netflix', rank: 2 },
  { period: 'Q3 2023', entity: 'amazon', rank: 3 },
  { period: 'Q3 2023', entity: 'hbo', rank: 4 },
  { period: 'Q3 2023', entity: 'apple', rank: 5 },
  // Q4 2023
  { period: 'Q4 2023', entity: 'disney', rank: 1 },
  { period: 'Q4 2023', entity: 'amazon', rank: 2 },
  { period: 'Q4 2023', entity: 'netflix', rank: 3 },
  { period: 'Q4 2023', entity: 'apple', rank: 4 },
  { period: 'Q4 2023', entity: 'hbo', rank: 5 },
  // Q1 2024
  { period: 'Q1 2024', entity: 'amazon', rank: 1 },
  { period: 'Q1 2024', entity: 'netflix', rank: 2 },
  { period: 'Q1 2024', entity: 'apple', rank: 3 },
  { period: 'Q1 2024', entity: 'disney', rank: 4 },
  { period: 'Q1 2024', entity: 'hbo', rank: 5 },
  // Q2 2024
  { period: 'Q2 2024', entity: 'netflix', rank: 1 },
  { period: 'Q2 2024', entity: 'amazon', rank: 2 },
  { period: 'Q2 2024', entity: 'apple', rank: 3 },
  { period: 'Q2 2024', entity: 'disney', rank: 4 },
  { period: 'Q2 2024', entity: 'hbo', rank: 5 },
];

// Group data by entity for easy lookup
export const entityData: Record<EntityKey, AreaBumpDatum[]> = {
  netflix: areaBumpData.filter((d) => d.entity === 'netflix'),
  disney: areaBumpData.filter((d) => d.entity === 'disney'),
  hbo: areaBumpData.filter((d) => d.entity === 'hbo'),
  amazon: areaBumpData.filter((d) => d.entity === 'amazon'),
  apple: areaBumpData.filter((d) => d.entity === 'apple'),
};

export const getEntity = (d: AreaBumpDatum) => d.entity;
export const getPeriod = (d: AreaBumpDatum) => d.period;
export const getRank = (d: AreaBumpDatum) => d.rank;

export function toExportRows(): ExportRow[] {
  const rows: ExportRow[] = [];
  for (const period of periods) {
    const row: ExportRow = { Period: period };
    for (const key of entityKeys) {
      const datum = areaBumpData.find((d) => d.period === period && d.entity === key);
      if (datum) {
        row[entityLabels[key]] = datum.rank;
      }
    }
    rows.push(row);
  }
  return rows;
}

export function fromExportRows(rows: ExportRow[]): AreaBumpDatum[] {
  if (!rows.length) return [];
  const schema = analyzeRows(rows);

  // The export format is PIVOTED: {Period: "Q1 2024", Netflix: 1, Disney: 2, ...}
  // Each numeric column is an entity with rank values per period.
  const periodCol = schema.dateCol ?? schema.labelCol ?? schema.stringCols[0];
  if (!periodCol || schema.numericCols.length === 0) return [];

  const result: AreaBumpDatum[] = [];
  for (const row of rows) {
    const period = String(row[periodCol] ?? '');
    for (const entityCol of schema.numericCols) {
      result.push({
        period,
        entity: entityCol.toLowerCase(),
        rank: Number(row[entityCol] ?? 0) || 0,
      });
    }
  }
  return result;
}

export function resolveData(extRows?: ExportRow[]) {
  if (extRows) {
    const data = fromExportRows(extRows);
    if (!data.length) return { areaBumpData, entityKeys, entityData, entityLabels, periods };
    const derivedPeriods = [...new Set(data.map(getPeriod))];
    const derivedEntityKeys = [...new Set(data.map(getEntity))] as EntityKey[];
    const derivedEntityData = {} as Record<EntityKey, AreaBumpDatum[]>;
    const derivedEntityLabels = {} as Record<EntityKey, string>;
    for (const key of derivedEntityKeys) {
      derivedEntityData[key] = data.filter((d) => d.entity === key);
      // Capitalize entity name for display: "netflix" → "Netflix"
      derivedEntityLabels[key] = key.charAt(0).toUpperCase() + key.slice(1);
    }
    return {
      areaBumpData: data,
      entityKeys: derivedEntityKeys,
      entityData: derivedEntityData,
      entityLabels: derivedEntityLabels,
      periods: derivedPeriods,
    };
  }
  return {
    areaBumpData,
    entityKeys,
    entityData,
    entityLabels,
    periods,
  };
}
