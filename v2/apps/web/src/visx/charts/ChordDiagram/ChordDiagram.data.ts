import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn } from '@core/data';

export interface ChordEntity {
  name: string;
  color: string;
}

/** D1 — Datum alias for compliance */
export type ChordDiagramDatum = ChordEntity;

/**
 * Departments and their collaboration colors.
 * Colors are assigned in ChordDiagram.styles.ts via tokens.
 */
export const entities: ChordEntity[] = [
  { name: 'Engineering', color: '' },
  { name: 'Design',      color: '' },
  { name: 'Product',     color: '' },
  { name: 'Marketing',   color: '' },
  { name: 'Sales',       color: '' },
];

export const chordDiagramData = entities;

/**
 * Square matrix of project collaboration hours.
 * matrix[i][j] = hours flowing from entity i to entity j.
 */
export const matrix: number[][] = [
  [0, 120, 80, 40, 20],   // Engineering -> others
  [90, 0, 100, 30, 15],   // Design -> others
  [70, 85, 0, 60, 50],    // Product -> others
  [25, 20, 55, 0, 80],    // Marketing -> others
  [15, 10, 45, 90, 0],    // Sales -> others
];

/** Total flow for an entity given a matrix */
export function entityTotalFromMatrix(mat: number[][], index: number): number {
  let total = 0;
  for (let j = 0; j < mat.length; j++) {
    total += mat[index][j]; // outgoing
    total += mat[j][index]; // incoming
  }
  return total;
}

/** Total outgoing + incoming flow for an entity (uses static matrix) */
export function entityTotal(index: number): number {
  return entityTotalFromMatrix(matrix, index);
}

export const getName = (d: ChordEntity) => d.name;
export const getColor = (d: ChordEntity) => d.color;

export function toExportRows(): ExportRow[] {
  const rows: ExportRow[] = [];
  for (let i = 0; i < entities.length; i++) {
    for (let j = 0; j < entities.length; j++) {
      if (matrix[i][j] > 0) {
        rows.push({
          From: entities[i].name,
          To: entities[j].name,
          Hours: matrix[i][j],
        });
      }
    }
  }
  return rows;
}

/**
 * Reconstruct entities + matrix from edge-list export rows.
 * Each row has: From (string), To (string), Hours/Value (number).
 */
export function fromExportRows(rows: ExportRow[]): { entities: ChordEntity[]; matrix: number[][] } {
  if (!rows.length) return { entities: [], matrix: [] };

  const fromCol = findStringColumn(rows, ['from', 'source', 'origin', 'sender']);
  const toCol = findStringColumn(rows, ['to', 'target', 'destination', 'receiver']);
  const valueCol = findNumericColumn(rows, ['hours', 'value', 'flow', 'weight', 'amount']);

  // Collect unique entity names preserving order
  const nameSet = new Set<string>();
  for (const row of rows) {
    if (fromCol) nameSet.add(String(row[fromCol]));
    if (toCol) nameSet.add(String(row[toCol]));
  }
  const names = Array.from(nameSet);
  const nameIndex = new Map(names.map((n, i) => [n, i]));

  const n = names.length;
  const mat: number[][] = Array.from({ length: n }, () => Array(n).fill(0));

  for (const row of rows) {
    const from = fromCol ? String(row[fromCol]) : '';
    const to = toCol ? String(row[toCol]) : '';
    const val = valueCol ? Number(row[valueCol]) || 0 : 0;
    const fi = nameIndex.get(from);
    const ti = nameIndex.get(to);
    if (fi !== undefined && ti !== undefined) {
      mat[fi][ti] = val;
    }
  }

  const ents: ChordEntity[] = names.map((name) => ({ name, color: '' }));
  return { entities: ents, matrix: mat };
}

export function resolveData(extRows?: ExportRow[]) {
  if (extRows) {
    const result = fromExportRows(extRows);
    return {
      entities: result.entities,
      matrix: result.matrix,
    };
  }
  return {
    entities,
    matrix,
  };
}
