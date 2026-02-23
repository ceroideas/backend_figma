import type { ExportRow } from '@core/types';
import { findStringColumn, remainingNumericColumns } from '@core/data';

export interface AccretionDilutionDatum {
  scenario: string;
  standaloneEPS: number;
  proFormaNoSynergies: number;
  proFormaWithSynergies: number;
}

export const accretionDilutionData: AccretionDilutionDatum[] = [
  { scenario: '$0M',   standaloneEPS: 3.25, proFormaNoSynergies: 2.95, proFormaWithSynergies: 2.95 },
  { scenario: '$50M',  standaloneEPS: 3.25, proFormaNoSynergies: 2.95, proFormaWithSynergies: 3.15 },
  { scenario: '$100M', standaloneEPS: 3.25, proFormaNoSynergies: 2.95, proFormaWithSynergies: 3.35 },
  { scenario: '$150M', standaloneEPS: 3.25, proFormaNoSynergies: 2.95, proFormaWithSynergies: 3.55 },
  { scenario: '$200M', standaloneEPS: 3.25, proFormaNoSynergies: 2.95, proFormaWithSynergies: 3.75 },
];

export const getScenario = (d: AccretionDilutionDatum) => d.scenario;
export const getStandaloneEPS = (d: AccretionDilutionDatum) => d.standaloneEPS;
export const getProFormaNoSynergies = (d: AccretionDilutionDatum) => d.proFormaNoSynergies;
export const getProFormaWithSynergies = (d: AccretionDilutionDatum) => d.proFormaWithSynergies;

export const scenarioDomain = accretionDilutionData.map(getScenario);
export const seriesKeys = ['standaloneEPS', 'proFormaNoSynergies', 'proFormaWithSynergies'] as const;
export const seriesLabels: Record<string, string> = {
  standaloneEPS: 'Standalone EPS',
  proFormaNoSynergies: 'Pro Forma (No Synergies)',
  proFormaWithSynergies: 'Pro Forma (With Synergies)',
};

export const standaloneEPSValue = accretionDilutionData[0].standaloneEPS;

const allValues = accretionDilutionData.flatMap((d) => [
  d.standaloneEPS,
  d.proFormaNoSynergies,
  d.proFormaWithSynergies,
]);
export const valueDomain: [number, number] = [0, Math.max(...allValues) * 1.15];

/** Determine if a pro forma value is accretive or dilutive relative to standalone */
export function isAccretive(proFormaValue: number, standalone: number): boolean {
  return proFormaValue >= standalone;
}

export function toExportRows(): ExportRow[] {
  return accretionDilutionData.map((d) => ({
    Scenario: d.scenario,
    'Standalone EPS': d.standaloneEPS,
    'Pro Forma (No Synergies)': d.proFormaNoSynergies,
    'Pro Forma (With Synergies)': d.proFormaWithSynergies,
    'Impact (No Synergies)': `${((d.proFormaNoSynergies - d.standaloneEPS) / d.standaloneEPS * 100).toFixed(1)}%`,
    'Impact (With Synergies)': `${((d.proFormaWithSynergies - d.standaloneEPS) / d.standaloneEPS * 100).toFixed(1)}%`,
  }));
}

export function fromExportRows(rows: ExportRow[]): AccretionDilutionDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['scenario']);
  if (!labelKey) return [];
  const numCols = remainingNumericColumns(rows, []);
  return rows.map(row => ({
    scenario: String(row[labelKey] ?? ''),
    standaloneEPS: Number(row[numCols[0] ?? ''] ?? 0) || 0,
    proFormaNoSynergies: Number(row[numCols[1] ?? ''] ?? 0) || 0,
    proFormaWithSynergies: Number(row[numCols[2] ?? ''] ?? 0) || 0,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : accretionDilutionData;
  const allValues = data.flatMap((d) => [
  d.standaloneEPS,
  d.proFormaNoSynergies,
  d.proFormaWithSynergies,
]);
  return {
    accretionDilutionData: data,
    scenarioDomain: data.map(getScenario),
    standaloneEPSValue: data[0].standaloneEPS,
    valueDomain: [0, Math.max(...allValues) * 1.15],
  };
}
